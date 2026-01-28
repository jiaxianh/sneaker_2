import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { PrismaModule } from './prisma/prisma.module';
import { SneakersModule } from './sneakers/sneakers.module';
import { PricesModule } from './prices/prices.module';
import { CollectorModule } from './collector/collector.module';
import { ArbitrageModule } from './arbitrage/arbitrage.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
      },
    }),
    PrismaModule,
    SneakersModule,
    PricesModule,
    CollectorModule,
    ArbitrageModule,
  ],
})
export class AppModule {}
