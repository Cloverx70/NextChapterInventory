import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UsePipes,
  ValidationPipe,
  Res,
  Query,
  Put,
} from '@nestjs/common';
import { DealService } from '../deal/deal.service';
import { CreateDealDto } from './dto/create-deal.dto';
import { UpdateDealDto } from './dto/update-deal.dto';
import { Response } from 'express';
import { ValidateStartEndTimePipe } from 'src/pipes/validate-start-end-time.pipe';

@Controller('deal')
export class DealController {
  constructor(private readonly dealService: DealService) {}

  @Post()
  @UsePipes(
    new ValidationPipe({
      transform: true,
      forbidNonWhitelisted: true,
      whitelist: true,
    }),
  )
  async create(
    @Body(ValidateStartEndTimePipe) createDealDto: CreateDealDto,
    @Res() res: Response,
  ) {
    const response = await this.dealService.create(createDealDto);

    return res.status(response.code).json(response);
  }

  @Get()
  async findAll(
    @Query('q') query: string,
    @Query('l') limit: number,
    @Query('p') page: number,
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
  @UsePipes(
    new ValidationPipe({
      transform: true,
      forbidNonWhitelisted: true,
      whitelist: true,
    }),
  )
  async update(
    @Param('id') id: string,
    @Body() updateDealDto: UpdateDealDto,
    @Res() res: Response,
  ) {
    console.log(updateDealDto.config);

    const response = await this.dealService.update(id, updateDealDto);

    return res.status(response.code).json(response);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    const response = await this.dealService.remove(id);

    return res.status(response.code).json(response);
  }
}
