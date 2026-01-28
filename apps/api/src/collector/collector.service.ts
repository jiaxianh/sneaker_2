import { Injectable } from '@nestjs/common';
import SneaksAPI from 'sneaks-api';
import { SneakersService } from '../sneakers/sneakers.service';
import { PricesService } from '../prices/prices.service';

@Injectable()
export class CollectorService {
  private sneaksAPI: SneaksAPI;

  constructor(
    private sneakersService: SneakersService,
    private pricesService: PricesService,
  ) {
    this.sneaksAPI = new SneaksAPI();
  }

  async collectPricesForSneaker(styleId: string) {
    try {
      // Get sneaker info
      const sneaker = await this.sneakersService.findByStyleId(styleId).catch(() => null);
      if (!sneaker) {
        console.log(`Sneaker ${styleId} not found, skipping...`);
        return;
      }

      // Fetch prices from sneaks-api
      const productInfo = await this.sneaksAPI.getProductPrices(styleId);

      if (!productInfo || !productInfo.resellPrices) {
        console.log(`No price data for ${styleId}`);
        return;
      }

      const platforms = ['stockx', 'goat', 'flightclub'];
      const prices = productInfo.resellPrices;

      // Collect prices for each platform
      for (const platform of platforms) {
        const platformData = prices[platform];
        if (!platformData) continue;

        // Get average prices (size "ALL")
        const lowestAsk = platformData.lowestResellPrice?.price
          ? parseFloat(platformData.lowestResellPrice.price)
          : null;
        const highestBid = platformData.highestBid?.price
          ? parseFloat(platformData.highestBid.price)
          : null;
        const lastSale = platformData.lastSale?.price
          ? parseFloat(platformData.lastSale.price)
          : null;

        if (lowestAsk || highestBid || lastSale) {
          await this.pricesService.createPrice({
            sneakerId: sneaker.id,
            platform: platform,
            size: 'ALL',
            lowestAsk,
            highestBid,
            lastSale,
          });
        }

        // Also collect size-specific prices if available
        if (platformData.sizeMap) {
          for (const [size, sizeData] of Object.entries(platformData.sizeMap)) {
            const sizeLowestAsk = (sizeData as any).lowestResellPrice?.price
              ? parseFloat((sizeData as any).lowestResellPrice.price)
              : null;
            const sizeHighestBid = (sizeData as any).highestBid?.price
              ? parseFloat((sizeData as any).highestBid.price)
              : null;
            const sizeLastSale = (sizeData as any).lastSale?.price
              ? parseFloat((sizeData as any).lastSale.price)
              : null;

            if (sizeLowestAsk || sizeHighestBid || sizeLastSale) {
              await this.pricesService.createPrice({
                sneakerId: sneaker.id,
                platform: platform,
                size: size,
                lowestAsk: sizeLowestAsk,
                highestBid: sizeHighestBid,
                lastSale: sizeLastSale,
              });
            }
          }
        }
      }

      console.log(`✅ Collected prices for ${styleId}`);
    } catch (error) {
      console.error(`❌ Error collecting prices for ${styleId}:`, error);
      throw error;
    }
  }

  async collectAllTrackedSneakers() {
    const sneakers = await this.sneakersService.getAllTracked();
    console.log(`📊 Collecting prices for ${sneakers.length} tracked sneakers...`);

    for (const sneaker of sneakers) {
      try {
        await this.collectPricesForSneaker(sneaker.styleId);
        // Add delay to avoid rate limiting
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Failed to collect prices for ${sneaker.styleId}:`, error);
      }
    }

    console.log('✅ Price collection completed');
  }
}
