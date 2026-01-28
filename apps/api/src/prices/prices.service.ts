import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class PricesService {
  constructor(private prisma: PrismaService) {}

  async createPrice(data: {
    sneakerId: string;
    platform: string;
    size: string;
    lowestAsk?: number;
    highestBid?: number;
    lastSale?: number;
  }) {
    return this.prisma.price.create({
      data: {
        sneakerId: data.sneakerId,
        platform: data.platform,
        size: data.size,
        lowestAsk: data.lowestAsk ? new Prisma.Decimal(data.lowestAsk) : null,
        highestBid: data.highestBid ? new Prisma.Decimal(data.highestBid) : null,
        lastSale: data.lastSale ? new Prisma.Decimal(data.lastSale) : null,
      },
    });
  }

  async getPriceHistory(sneakerId: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return this.prisma.price.findMany({
      where: {
        sneakerId,
        recordedAt: {
          gte: startDate,
        },
      },
      orderBy: {
        recordedAt: 'asc',
      },
    });
  }

  async getLatestPrices(sneakerId: string) {
    const prices = await this.prisma.price.findMany({
      where: { sneakerId },
      orderBy: { recordedAt: 'desc' },
      distinct: ['platform', 'size'],
      take: 20,
    });

    // Group by platform and size, get latest for each
    const grouped = new Map<string, any>();
    for (const price of prices) {
      const key = `${price.platform}-${price.size}`;
      if (!grouped.has(key)) {
        grouped.set(key, price);
      }
    }

    return Array.from(grouped.values());
  }
}
