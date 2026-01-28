import { Controller, Post, Body } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bullmq';
import { CollectorService } from './collector.service';

@Controller('api/collector')
export class CollectorController {
  constructor(
    @InjectQueue('price-collection') private priceCollectionQueue: Queue,
    private collectorService: CollectorService,
  ) {}

  @Post('run')
  async runCollection(@Body() body?: { styleId?: string }) {
    if (body?.styleId) {
      // Collect for specific sneaker
      await this.priceCollectionQueue.add('collect-prices', {
        styleId: body.styleId,
      });
      return { message: `Price collection queued for ${body.styleId}` };
    } else {
      // Collect for all tracked sneakers
      await this.priceCollectionQueue.add('collect-all', {});
      return { message: 'Price collection queued for all tracked sneakers' };
    }
  }

  @Post('run-sync')
  async runCollectionSync(@Body() body?: { styleId?: string }) {
    if (body?.styleId) {
      await this.collectorService.collectPricesForSneaker(body.styleId);
      return { message: `Prices collected for ${body.styleId}` };
    } else {
      await this.collectorService.collectAllTrackedSneakers();
      return { message: 'Prices collected for all tracked sneakers' };
    }
  }
}
