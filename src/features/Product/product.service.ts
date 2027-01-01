import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Category } from 'src/database/entities/category.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { Product } from 'src/database/entities/product.entity';
import { Repository } from 'typeorm';
import { UpdateProductDto } from './dto/update-product.dto';
import handleError from 'src/utils/handleError';
import newResponse from 'src/utils/newResponse';
import { InjectRepository } from '@nestjs/typeorm';
import { S3Service } from 'src/utils/S3/s3.service';
import { RecountStockDto } from './dto/recount-stock.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,

    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,

    private readonly s3Service: S3Service,
  ) {}

  async create(
    createProductDto: CreateProductDto,
    Image?: Express.Multer.File,
  ) {
    try {
      const NewProduct = this.productRepo.create({
        ...createProductDto,
        status: 'inactive',
        totalPrice:
          createProductDto.wholesalePrice + createProductDto.profitPrice,
      });

      const SKUExists = await this.productRepo.findOne({
        where: { sku: createProductDto.sku },
      });

      if (SKUExists) {
        const dupSKU = await this.generateDuplicateSku(createProductDto.sku);

        NewProduct.sku = dupSKU;
      }

      if (createProductDto.cid) {
        const category = await this.categoryRepo.findOne({
          where: { id: createProductDto.cid },
        });

        if (!category) throw new NotFoundException('Category not found');

        NewProduct.category = category;
      }

      if (Image) {
        const s3Response = await this.s3Service.uploadFile(Image, 'products');

        if (!s3Response) throw new BadRequestException('error uploading image');

        NewProduct.ImageURL = s3Response?.url;
      }

      await this.productRepo.save(NewProduct);

      return newResponse(201, 'Successfully created product');
    } catch (e) {
      handleError(e);
    }
  }

  async duplicate(pid: string) {
    try {
      const product = await this.productRepo.findOne({ where: { id: pid } });

      if (!product) throw new NotFoundException('Product not found');

      const dupSKU = await this.generateDuplicateSku(product.sku);

      if (product.ImageURL) {
        const s3Response = await this.s3Service.duplicateFileByURL(
          product.ImageURL,
          'products',
        );

        if (!s3Response)
          throw new BadRequestException('error duplicating image');

        product.ImageURL = s3Response?.url;
      }
      const duplicate = this.productRepo.create({
        ...product,
        sku: dupSKU,
        createdAt: undefined,
        updatedAt: undefined,
        id: undefined,
      });

      await this.productRepo.save(duplicate);

      return newResponse(201, 'Successfully duplicated product');
    } catch (e) {
      handleError(e);
    }
  }

  async findAll(q: string, limit: number, page: number) {
    try {
      let productsQ = this.productRepo
        .createQueryBuilder('p')
        .leftJoinAndSelect('p.category', 'category');

      if (q)
        productsQ = productsQ.where(
          'p.title like :query or p.sku like :query',
          {
            query: `%${q}%`,
          },
        );

      const [products, total] =
        limit && page
          ? await productsQ
              .orderBy('p.updatedAt', 'DESC')
              .skip((page - 1) * limit)
              .take(limit)
              .getManyAndCount()
          : await productsQ.getManyAndCount();

      return newResponse(200, 'Successfully retrieved products', {
        products,
        page,
        limit,
        total,
        hasMore: page * limit < total,
      });
    } catch (e) {
      handleError(e);
    }
  }

  async findOne(id: string) {
    try {
      const product = await this.productRepo.findOne({
        where: { id: id },
        relations: ['category'],
      });

      if (!product) throw new NotFoundException('Product not found');

      return newResponse(200, 'Successfully retreived product', product);
    } catch (e) {
      handleError(e);
    }
  }

  async update(
    id: string,
    updateProductDto: UpdateProductDto,
    Image?: Express.Multer.File,
  ) {
    try {
      const product = await this.productRepo.findOne({ where: { id: id } });

      if (!product) throw new NotFoundException('Product not found');

      if (updateProductDto.cid === null) {
        product.category = null;
      }

      if (updateProductDto.cid) {
        const category = await this.categoryRepo.findOne({
          where: { id: updateProductDto.cid },
        });

        if (!category) throw new NotFoundException('Category not found');

        product.category = category;
      }

      if (Image) {
        if (product.ImageURL) {
          const deleteFileByUrlResponse = await this.s3Service.deleteFileByUrl(
            product.ImageURL,
          );

          if (!deleteFileByUrlResponse.ok)
            throw new BadRequestException(
              'Error deleting old image from bucket',
            );
        }

        const s3Response = await this.s3Service.uploadFile(Image, 'products');

        if (!s3Response) throw new BadRequestException('error uploading image');

        product.ImageURL = s3Response?.url;
      }

      if (product.ImageURL && updateProductDto.removeImage) {
        const deleteFileByUrlResponse = await this.s3Service.deleteFileByUrl(
          product.ImageURL,
        );

        if (!deleteFileByUrlResponse.ok)
          throw new BadRequestException('Error deleting old image from bucket');

        product.ImageURL = null;
      }

      const { cid, currency, ...RestDto } = updateProductDto;

      Object.assign(product, RestDto);

      if (
        updateProductDto.currency &&
        updateProductDto.currency !== product.currency
      ) {
        const USD_TO_EUR = 0.85;

        if (updateProductDto.currency === '$') {
          product.wholesalePrice /= USD_TO_EUR;
          product.profitPrice /= USD_TO_EUR;
        }

        if (updateProductDto.currency === '€') {
          product.wholesalePrice *= USD_TO_EUR;
          product.profitPrice *= USD_TO_EUR;
        }
        product.currency = currency;
      }

      product.totalPrice =
        Number(product.wholesalePrice) + Number(product.profitPrice);

      await this.productRepo.save(product);

      return newResponse(200, 'Successfully updated product');
    } catch (e) {
      handleError(e);
    }
  }

  async recountStock(id: string, RecountStockDto: RecountStockDto) {
    try {
      const product = await this.productRepo.findOne({ where: { id: id } });
      if (!product) throw new NotFoundException('product not found');

      if (RecountStockDto.type === 'increment') {
        product.stock += RecountStockDto.stockAdjustment;
      } else {
        if (!RecountStockDto.reason)
          throw new BadRequestException('Reason should not be empty');

        product.stock -= RecountStockDto.stockAdjustment;
      }

      await this.productRepo.save(product);

      return newResponse(201, 'recounted stock successfully');
    } catch (e) {
      handleError(e);
    }
  }

  async delete(id: string) {
    try {
      const product = await this.productRepo.findOne({ where: { id: id } });

      if (!product) throw new NotFoundException('Product Not Found');

      await this.productRepo.remove(product);

      return newResponse(200, 'Successfully deleted product');
    } catch (e) {
      handleError(e);
    }
  }

  private async generateDuplicateSku(baseSku: string) {
    let n = 1;
    while (true) {
      const candidate = `${baseSku}-COPY-${n}`;
      const exists = await this.productRepo.exist({
        where: { sku: candidate },
      });
      if (!exists) return candidate;
      n++;
    }
  }
}
1;
