import { Processor, WorkerHost } from '@nestjs/bull';
import { Job } from 'bullmq';
import { CollectorService } from './collector.service';

@Processor('price-collection')
export class CollectorProcessor extends WorkerHost {
  constructor(private collectorService: CollectorService) {
    super();
  }

  async process(job: Job) {
    const { styleId } = job.data;

    if (styleId) {
      await this.collectorService.collectPricesForSneaker(styleId);
    } else {
      await this.collectorService.collectAllTrackedSneakers();
    }

    return { success: true };
  }
}
