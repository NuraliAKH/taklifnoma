import { Controller, Post, Get, Body, Param, Query, ParseUUIDPipe, UseGuards, Request } from '@nestjs/common';
import { OrdersService, toPublicOrder } from './orders.service';
import { Order } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Body('templateId') templateId: number,
    @Body('formData') formData: any,
    @Body('promocode') promocode: string,
    @Request() req: any,
  ): Promise<Order> {
    return this.ordersService.create(templateId, formData, req.user, promocode);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  async findMyOrders(
    @Request() req: any,
    @Query('orderIds') orderIdsQuery?: string,
  ): Promise<Order[]> {
    const orderIds = orderIdsQuery ? orderIdsQuery.split(',').filter(Boolean) : [];
    return this.ordersService.findByUser(req.user.id, orderIds);
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return toPublicOrder(await this.ordersService.findOne(id));
  }

  @Post(':id/rsvp')
  async addRsvp(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('name') name: string,
    @Body('attending') attending: boolean,
    @Body('guestCount') guestCount: number,
    @Body('wishes') wishes: string,
  ) {
    return toPublicOrder(await this.ordersService.addRsvp(id, { name, attending, guestCount, wishes }));
  }

  @Get('admin/list')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<any> {
    return this.ordersService.findAll(
      page ? parseInt(page, 10) : undefined,
      limit ? parseInt(limit, 10) : undefined,
    );
  }
}
