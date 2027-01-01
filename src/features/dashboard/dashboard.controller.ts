import { Controller, Get, Query } from '@nestjs/common';

import { UserRole } from 'src/database/entities/user.entity';
import newResponse from 'src/utils/newResponse';
import { Roles } from '../auth/decorators/roles.decorator';
import { DashboardService } from './dashboard.service';
import { DashboardQueryDto } from './dto/dashboard-query.dto';

@Controller('dashboard')
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  async getOverview(@Query() query: DashboardQueryDto) {
    const data = await this.dashboardService.getOverview(query.period);

    return newResponse(200, 'Dashboard overview retrieved successfully', data);
  }
}
