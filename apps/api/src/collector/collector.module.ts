import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { CollectorService } from './collector.service';
import { CollectorProcessor } from './collector.processor';
import { CollectorController } from './collector.controller';
import { SneakersModule } from '../sneakers/sneakers.module';
import { PricesModule } from '../prices/prices.module';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'price-collection',
    }),
    SneakersModule,
    PricesModule,
  ],
  controllers: [CollectorController],
  providers: [CollectorService, CollectorProcessor],
  exports: [CollectorService],
})
export class CollectorModule {}
