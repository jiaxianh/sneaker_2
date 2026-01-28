import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface PlatformFees {
  sellerFee: number; // Percentage
  paymentFee?: number; // Percentage
  cashoutFee?: number; // Percentage
}

const PLATFORM_FEES: Record<string, PlatformFees> = {
  stockx: {
    sellerFee: 0.10, // 10%
    paymentFee: 0.03, // 3%
  },
  goat: {
    sellerFee: 0.095, // 9.5%
    cashoutFee: 0.029, // 2.9%
  },
  flightclub: {
    sellerFee: 0.095, // 9.5%
  },
};

@Injectable()
export class ArbitrageService {
  constructor(private prisma: PrismaService) {}

  private calculateNetPrice(price: number, platform: string): number {
    const fees = PLATFORM_FEES[platform.toLowerCase()];
    if (!fees) return price;

    let netPrice = price * (1 - fees.sellerFee);
    if (fees.paymentFee) {
      netPrice = netPrice * (1 - fees.paymentFee);
    }
    if (fees.cashoutFee) {
      netPrice = netPrice * (1 - fees.cashoutFee);
    }

    return netPrice;
  }

  async findArbitrageOpportunities(size: string = 'ALL', minProfit: number = 10) {
    // Get all tracked sneakers
    const sneakers = await this.prisma.sneaker.findMany({
      include: {
        prices: {
          where: {
            size: size,
            recordedAt: {
              gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
            },
          },
          orderBy: {
            recordedAt: 'desc',
          },
          distinct: ['platform'],
        },
      },
    });

    const opportunities = [];

    for (const sneaker of sneakers) {
      if (sneaker.prices.length < 2) continue;

      // Group prices by platform, get latest for each
      const platformPrices = new Map<string, any>();
      for (const price of sneaker.prices) {
        if (!platformPrices.has(price.platform)) {
          platformPrices.set(price.platform, price);
        }
      }

      const prices = Array.from(platformPrices.values());
      if (prices.length < 2) continue;

      // Find buy and sell opportunities
      for (let i = 0; i < prices.length; i++) {
        for (let j = 0; j < prices.length; j++) {
          if (i === j) continue;

          const buyPrice = prices[i];
          const sellPrice = prices[j];

          if (!buyPrice.lowestAsk || !sellPrice.lowestAsk) continue;

          const buyAmount = parseFloat(buyPrice.lowestAsk.toString());
          const sellAmount = parseFloat(sellPrice.lowestAsk.toString());

          const buyNet = this.calculateNetPrice(buyAmount, buyPrice.platform);
          const sellNet = this.calculateNetPrice(sellAmount, sellPrice.platform);

          const profit = sellNet - buyNet;
          const profitMargin = (profit / buyNet) * 100;

          if (profit >= minProfit) {
            opportunities.push({
              sneaker: {
                id: sneaker.id,
                styleId: sneaker.styleId,
                name: sneaker.name,
                brand: sneaker.brand,
                imageUrl: sneaker.imageUrl,
              },
              size: size,
              buyPlatform: buyPrice.platform,
              buyPrice: buyAmount,
              buyNetPrice: buyNet,
              sellPlatform: sellPrice.platform,
              sellPrice: sellAmount,
              sellNetPrice: sellNet,
              profit: profit,
              profitMargin: profitMargin,
              recordedAt: new Date(),
            });
          }
        }
      }
    }

    // Sort by profit margin (descending)
    opportunities.sort((a, b) => b.profitMargin - a.profitMargin);

    return opportunities;
  }
}
