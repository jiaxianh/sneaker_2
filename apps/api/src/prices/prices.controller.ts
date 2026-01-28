import { Controller, Get, Param, Query } from '@nestjs/common';
import { PricesService } from './prices.service';

@Controller('api/prices')
export class PricesController {
  constructor(private readonly pricesService: PricesService) {}

  @Get('sneaker/:sneakerId')
  async getPriceHistory(
    @Param('sneakerId') sneakerId: string,
    @Query('days') days?: string,
  ) {
    const daysNum = days ? parseInt(days, 10) : 30;
    return this.pricesService.getPriceHistory(sneakerId, daysNum);
  }

  @Get('sneaker/:sneakerId/latest')
  async getLatestPrices(@Param('sneakerId') sneakerId: string) {
    return this.pricesService.getLatestPrices(sneakerId);
  }
}
