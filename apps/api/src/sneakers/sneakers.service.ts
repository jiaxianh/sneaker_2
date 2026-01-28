import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import SneaksAPI from 'sneaks-api';

@Injectable()
export class SneakersService {
  private sneaksAPI: SneaksAPI;

  constructor(private prisma: PrismaService) {
    this.sneaksAPI = new SneaksAPI();
  }

  async search(query: string) {
    try {
      const results = await this.sneaksAPI.getProducts(query, 20);
      return results.map((sneaker: any) => ({
        styleId: sneaker.styleID,
        brand: sneaker.brand || 'Unknown',
        name: sneaker.shoeName || sneaker.name,
        colorway: sneaker.colorway,
        retailPrice: sneaker.retailPrice ? parseFloat(sneaker.retailPrice) : null,
        imageUrl: sneaker.thumbnail || sneaker.imageUrl,
        lowestResellPrice: sneaker.lowestResellPrice,
        resellLinks: sneaker.resellLinks,
      }));
    } catch (error) {
      console.error('Error searching sneakers:', error);
      throw new Error('Failed to search sneakers');
    }
  }

  async findByStyleId(styleId: string) {
    const sneaker = await this.prisma.sneaker.findUnique({
      where: { styleId },
      include: {
        prices: {
          orderBy: { recordedAt: 'desc' },
          take: 100,
        },
      },
    });

    if (!sneaker) {
      throw new NotFoundException(`Sneaker with styleId ${styleId} not found`);
    }

    return sneaker;
  }

  async createOrUpdate(data: {
    styleId: string;
    brand: string;
    name: string;
    colorway?: string;
    retailPrice?: number;
    imageUrl?: string;
  }) {
    return this.prisma.sneaker.upsert({
      where: { styleId: data.styleId },
      update: {
        brand: data.brand,
        name: data.name,
        colorway: data.colorway,
        retailPrice: data.retailPrice,
        imageUrl: data.imageUrl,
      },
      create: data,
    });
  }

  async track(styleId: string) {
    // First, try to get sneaker info from sneaks-api
    try {
      const results = await this.sneaksAPI.getProducts(styleId, 1);
      if (results && results.length > 0) {
        const sneakerData = results[0];
        await this.createOrUpdate({
          styleId: sneakerData.styleID || styleId,
          brand: sneakerData.brand || 'Unknown',
          name: sneakerData.shoeName || sneakerData.name || styleId,
          colorway: sneakerData.colorway,
          retailPrice: sneakerData.retailPrice ? parseFloat(sneakerData.retailPrice) : null,
          imageUrl: sneakerData.thumbnail || sneakerData.imageUrl,
        });
      }
    } catch (error) {
      console.error('Error fetching sneaker info:', error);
    }

    // Return the sneaker (create if doesn't exist)
    return this.prisma.sneaker.upsert({
      where: { styleId },
      update: {},
      create: {
        styleId,
        brand: 'Unknown',
        name: styleId,
      },
    });
  }

  async getAllTracked() {
    return this.prisma.sneaker.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        prices: {
          orderBy: { recordedAt: 'desc' },
          take: 1,
          distinct: ['platform'],
        },
      },
    });
  }
}
