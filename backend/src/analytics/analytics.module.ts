import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AnalyticsController, OptionalJwtAuthGuard } from './analytics.controller';
import { AnalyticsService } from './analytics.service';

@Module({
  imports: [PrismaModule],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, OptionalJwtAuthGuard],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
