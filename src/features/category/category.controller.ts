import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Res,
  UsePipes,
  ValidationPipe,
  Put,
} from '@nestjs/common';
import type { Response } from 'express';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  async create(
    @Body() createCategoryDto: CreateCategoryDto,
    @Res() res: Response,
  ) {
    const response = await this.categoryService.create(createCategoryDto);

    return res.status(response.code).json(response);
  }

  @Get()
  async findAll(
    @Res() res: Response,
    @Query('q') query: string,
    @Query('l') limit: number,
    @Query('p') page: number,
  ) {
    const response = await this.categoryService.findAll(
      query,
      Number(limit),
      Number(page),
    );

    return res.status(response.code).json(response);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const response = await this.categoryService.findOne(id);

    return res.status(response.code).json(response);
  }

  @Put(':id')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  async update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
    @Res() res: Response,
  ) {
    const response = await this.categoryService.update(id, updateCategoryDto);

    return res.status(response.code).json(response);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    const response = await this.categoryService.delete(id);

    return res.status(response.code).json(response);
  }
}
