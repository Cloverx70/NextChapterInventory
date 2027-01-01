import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';

import { UserRole } from 'src/database/entities/user.entity';
import { Roles } from '../auth/decorators/roles.decorator';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Controller('category')
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  async create(@Body() dto: CreateCategoryDto, @Res() res: Response) {
    const response = await this.categoryService.create(dto);
    return res.status(response.code).json(response);
  }

  @Get()
  async findAll(
    @Res() res: Response,
    @Query('q') query = '',
    @Query('l') limit = 20,
    @Query('p') page = 1,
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
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
    @Res() res: Response,
  ) {
    const response = await this.categoryService.update(id, dto);
    return res.status(response.code).json(response);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    const response = await this.categoryService.delete(id);
    return res.status(response.code).json(response);
  }
}
