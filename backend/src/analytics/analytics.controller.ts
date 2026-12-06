import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Injectable,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AnalyticsService } from './analytics.service';
import { validateTrackDto } from './track.dto';

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser = any>(_err: any, user: TUser): TUser {
    return (user || null) as TUser;
  }
}

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('track')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(OptionalJwtAuthGuard)
  async track(@Body() body: unknown, @Req() req: Request & { user?: { id?: number } | null }) {
    const dto = validateTrackDto(body);
    const userId =
      req.user && typeof req.user.id === 'number' && Number.isFinite(req.user.id)
        ? req.user.id
        : null;
    const userAgentHeader = req.headers['user-agent'];
    const userAgent = typeof userAgentHeader === 'string' ? userAgentHeader : '';

    await this.analyticsService.track(dto, {
      userId,
      userAgent,
      ip: req.ip,
      cfCountry: req.headers['cf-ipcountry'],
    });
  }

  @Get('admin/overview')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async getOverview(@Query('from') from?: string, @Query('to') to?: string) {
    return this.analyticsService.getOverview(from, to);
  }

  @Get('admin/visitors')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async getVisitors(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: string,
  ) {
    return this.analyticsService.getVisitors(from, to, page);
  }

  @Get('admin/users')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async getUsers(@Query('search') search?: string, @Query('page') page?: string) {
    return this.analyticsService.getUsers(search, page);
  }

  @Get('admin/users/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async getUserDetails(@Param('id', ParseIntPipe) id: number) {
    return this.analyticsService.getUserDetails(id);
  }

  @Get('admin/events')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async getEvents(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: string,
    @Query('path') path?: string,
  ) {
    return this.analyticsService.getEvents(from, to, page, path);
  }

  @Get('admin/invites')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async getInvites(@Query('from') from?: string, @Query('to') to?: string) {
    return this.analyticsService.getInvites(from, to);
  }

  @Get('admin/export')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async exportCsv(
    @Res() res: Response,
    @Query('kind') kind?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const { filename, csv } = await this.analyticsService.exportCsv(kind, from, to);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(csv);
  }
}
