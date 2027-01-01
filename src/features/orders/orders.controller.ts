import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';

import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderQueryDto } from './dto/order-query.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from 'src/database/entities/user.entity';

type AuthenticatedRequest = Request & {
  user?: {
    id?: string;
    userId?: string;
    sub?: string;
  };
};

@Controller('orders')
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('summary')
  async getSummary() {
    return {
      data: await this.ordersService.getSummary(),
      message: 'Order summary retrieved successfully',
      code: 200,
    };
  }

  @Get()
  async getOrders(@Query() query: OrderQueryDto) {
    return {
      data: await this.ordersService.getOrders(query),
      message: 'Orders retrieved successfully',
      code: 200,
    };
  }

  @Get(':id')
  async getOrder(@Param('id') id: string) {
    return {
      data: await this.ordersService.getOrder(id),
      message: 'Order retrieved successfully',
      code: 200,
    };
  }

  @Post()
  async createOrder(
    @Body() dto: CreateOrderDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = this.getUserId(req);

    return {
      data: await this.ordersService.createOrder(dto, userId),
      message: 'Order created successfully',
      code: 201,
    };
  }

  @Patch(':id')
  async updateOrder(@Param('id') id: string, @Body() dto: UpdateOrderDto) {
    return {
      data: await this.ordersService.updateOrder(id, dto),
      message: 'Order updated successfully',
      code: 200,
    };
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return {
      data: await this.ordersService.updateStatus(id, dto, this.getUserId(req)),
      message: 'Order status updated successfully',
      code: 200,
    };
  }

  @Patch(':id/payment-status')
  async updatePaymentStatus(
    @Param('id') id: string,
    @Body() dto: UpdatePaymentStatusDto,
  ) {
    return {
      data: await this.ordersService.updatePaymentStatus(id, dto),
      message: 'Payment status updated successfully',
      code: 200,
    };
  }

  private getUserId(req: AuthenticatedRequest) {
    return req.user?.id ?? req.user?.userId ?? req.user?.sub ?? null;
  }
}
