import { Controller, Get, Query } from '@nestjs/common';
import { ArbitrageService } from './arbitrage.service';

@Controller('api/arbitrage')
export class ArbitrageController {
  constructor(private readonly arbitrageService: ArbitrageService) {}

  @Get()
  async getOpportunities(
    @Query('size') size?: string,
    @Query('minProfit') minProfit?: string,
  ) {
    const minProfitNum = minProfit ? parseFloat(minProfit) : 10;
    return this.arbitrageService.findArbitrageOpportunities(size || 'ALL', minProfitNum);
  }
}
