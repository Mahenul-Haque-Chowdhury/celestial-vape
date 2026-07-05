import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
  Patch,
  Param,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { AuditService } from '../audit/audit.service';

@Controller('v1/orders')
export class OrdersController {
  constructor(
    private ordersService: OrdersService,
    private audit: AuditService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('checkout')
  async checkout(
    @Req() req: { user: { id: string } },
    @Body() dto: CreateOrderDto,
  ) {
    const order = await this.ordersService.createOrder(req.user.id, dto);

    return {
      orderId: order.id,
      status: order.status,
      total: order.total,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  list(@Req() req: { user: { id: string } }) {
    return this.ordersService.listForUser(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin')
  listAll() {
    return this.ordersService.listAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch('admin/:id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
    @Req() req: { user: { id: string } },
  ) {
    const updated = await this.ordersService.updateStatus(id, dto.status);
    await this.audit.log(req.user.id, 'UPDATE_STATUS', 'Order', id, {
      status: dto.status,
    });
    return updated;
  }
}
