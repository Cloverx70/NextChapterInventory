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

import { ShippingService } from './shipping.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { CreateShippingMethodDto } from './dto/create-shipping-method.dto';
import { CreateShippingZoneDto } from './dto/create-shipping-zone.dto';
import { ShipmentQueryDto } from './dto/shipment-query.dto';
import { UpdateShipmentStatusDto } from './dto/update-shipment-status.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { UpdateShippingMethodDto } from './dto/update-shipping-method.dto';
import { UpdateShippingZoneDto } from './dto/update-shipping-zone.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from 'src/database/entities/user.entity';

type AuthenticatedRequest = Request & {
  user?: { id?: string; userId?: string; sub?: string };
};

@Controller('shipping')
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class ShippingController {
  constructor(private readonly shippingService: ShippingService) {}

  @Get('methods')
  async getMethods() {
    return {
      data: await this.shippingService.getMethods(),
      message: 'Shipping methods retrieved successfully',
      code: 200,
    };
  }

  @Post('methods')
  async createMethod(@Body() dto: CreateShippingMethodDto) {
    return {
      data: await this.shippingService.createMethod(dto),
      message: 'Shipping method created successfully',
      code: 201,
    };
  }

  @Patch('methods/:id')
  async updateMethod(
    @Param('id') id: string,
    @Body() dto: UpdateShippingMethodDto,
  ) {
    return {
      data: await this.shippingService.updateMethod(id, dto),
      message: 'Shipping method updated successfully',
      code: 200,
    };
  }

  @Get('zones')
  async getZones() {
    return {
      data: await this.shippingService.getZones(),
      message: 'Shipping zones retrieved successfully',
      code: 200,
    };
  }

  @Post('zones')
  async createZone(@Body() dto: CreateShippingZoneDto) {
    return {
      data: await this.shippingService.createZone(dto),
      message: 'Shipping zone created successfully',
      code: 201,
    };
  }

  @Patch('zones/:id')
  async updateZone(
    @Param('id') id: string,
    @Body() dto: UpdateShippingZoneDto,
  ) {
    return {
      data: await this.shippingService.updateZone(id, dto),
      message: 'Shipping zone updated successfully',
      code: 200,
    };
  }

  @Get('shipments/summary')
  async getShipmentSummary() {
    return {
      data: await this.shippingService.getShipmentSummary(),
      message: 'Shipment summary retrieved successfully',
      code: 200,
    };
  }

  @Get('shipments')
  async getShipments(@Query() query: ShipmentQueryDto) {
    return {
      data: await this.shippingService.getShipments(query),
      message: 'Shipments retrieved successfully',
      code: 200,
    };
  }

  @Get('shipments/:id')
  async getShipment(@Param('id') id: string) {
    return {
      data: await this.shippingService.getShipment(id),
      message: 'Shipment retrieved successfully',
      code: 200,
    };
  }

  @Post('shipments')
  async createShipment(
    @Body() dto: CreateShipmentDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return {
      data: await this.shippingService.createShipment(dto, this.getUserId(req)),
      message: 'Shipment created successfully',
      code: 201,
    };
  }

  @Patch('shipments/:id')
  async updateShipment(
    @Param('id') id: string,
    @Body() dto: UpdateShipmentDto,
  ) {
    return {
      data: await this.shippingService.updateShipment(id, dto),
      message: 'Shipment updated successfully',
      code: 200,
    };
  }

  @Patch('shipments/:id/status')
  async updateShipmentStatus(
    @Param('id') id: string,
    @Body() dto: UpdateShipmentStatusDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return {
      data: await this.shippingService.updateShipmentStatus(
        id,
        dto,
        this.getUserId(req),
      ),
      message: 'Shipment status updated successfully',
      code: 200,
    };
  }

  private getUserId(req: AuthenticatedRequest) {
    return req.user?.id ?? req.user?.userId ?? req.user?.sub ?? null;
  }
}
