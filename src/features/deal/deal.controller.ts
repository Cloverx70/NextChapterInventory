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
import { DealService } from './deal.service';
import { CreateDealDto } from './dto/create-deal.dto';
import { UpdateDealDto } from './dto/update-deal.dto';

@Controller('deal')
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class DealController {
  constructor(private readonly dealService: DealService) {}

  @Post()
  async create(@Body() dto: CreateDealDto, @Res() res: Response) {
    const response = await this.dealService.create(dto);
    return res.status(response.code).json(response);
  }

  @Get()
  async findAll(
    @Query('q') query = '',
    @Query('l') limit = 20,
    @Query('p') page = 1,
    @Res() res: Response,
  ) {
    const response = await this.dealService.findAll(
      query,
      Number(limit),
      Number(page),
    );
    return res.status(response.code).json(response);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const response = await this.dealService.findOne(id);
    return res.status(response.code).json(response);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateDealDto,
    @Res() res: Response,
  ) {
    const response = await this.dealService.update(id, dto);
    return res.status(response.code).json(response);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    const response = await this.dealService.remove(id);
    return res.status(response.code).json(response);
  }
}
