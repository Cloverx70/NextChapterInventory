import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Res,
  Put,
  UsePipes,
  ValidationPipe,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  Query,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import type { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from 'src/database/entities/user.entity';
import { RecountStockDto } from './dto/recount-stock.dto';

@Controller('product')
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body() createProductDto: CreateProductDto,
    @Res() res: Response,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 })],
      }),
    )
    Image?: Express.Multer.File,
  ) {
    const response = await this.productService.create(createProductDto, Image);

    return res.status(response?.code!).json({ ...response });
  }

  @Post('duplicate/:id')
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  async duplicate(@Param('id') id: string, @Res() res: Response) {
    const response = await this.productService.duplicate(id);

    return res.status(response?.code!).json({ ...response });
  }

  @Get()
  async findAll(
    @Res() res: Response,
    @Query('q') query: string,
    @Query('l') limit: number,
    @Query('p') page: number,
  ) {
    const response = await this.productService.findAll(
      query,
      Number(limit),
      Number(page),
    );

    return res.status(response?.code!).json({ ...response });
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const response = await this.productService.findOne(id);

    return res.status(response?.code!).json({ ...response });
  }

  @Put(':id')
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
    @Res() res: Response,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 })],
      }),
    )
    Image?: Express.Multer.File,
  ) {
    const response = await this.productService.update(
      id,
      updateProductDto,
      Image,
    );

    return res.status(response?.code!).json({ ...response });
  }

  @Put('stock-recount/:id')
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  @UseInterceptors(FileInterceptor('image'))
  async stockRecount(
    @Param('id') id: string,
    @Body() RecountStockDto: RecountStockDto,
    @Res() res: Response,
  ) {
    const response = await this.productService.recountStock(
      id,
      RecountStockDto,
    );

    return res.status(response?.code!).json({ ...response });
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    const response = await this.productService.delete(id);

    return res.status(response?.code!).json({ ...response });
  }
}
