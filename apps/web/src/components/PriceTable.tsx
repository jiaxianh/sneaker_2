'use client';

import { Price } from '@/lib/api';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface PriceTableProps {
  prices: Price[];
  selectedSize?: string;
}

export function PriceTable({ prices, selectedSize = 'ALL' }: PriceTableProps) {
  // Filter prices by size and get latest for each platform
  const filteredPrices = prices.filter((p) => p.size === selectedSize);
  const platformMap = new Map<string, Price>();

  filteredPrices.forEach((price) => {
    const existing = platformMap.get(price.platform);
    if (!existing || new Date(price.recordedAt) > new Date(existing.recordedAt)) {
      platformMap.set(price.platform, price);
    }
  });

  const platformPrices = Array.from(platformMap.values());
  
  // Find baseline (lowest ask)
  const baseline = platformPrices.reduce((min, p) => {
    const ask = p.lowestAsk ? parseFloat(p.lowestAsk.toString()) : Infinity;
    return ask < min ? ask : min;
  }, Infinity);

  const formatCurrency = (value: number | undefined) => {
    if (!value) return 'N/A';
    return `$${value.toFixed(2)}`;
  };

  const calculateDifference = (price: number) => {
    if (baseline === Infinity) return { text: 'baseline', className: '' };
    const diff = price - baseline;
    const percent = ((diff / baseline) * 100).toFixed(1);
    if (diff === 0) {
      return { text: 'baseline', className: '' };
    }
    return {
      text: `${diff > 0 ? '+' : ''}${formatCurrency(diff)} (${diff > 0 ? '+' : ''}${percent}%)`,
      className: diff > 0 ? 'text-red-600' : 'text-green-600',
    };
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Platform</TableHead>
            <TableHead>Lowest Ask</TableHead>
            <TableHead>Highest Bid</TableHead>
            <TableHead>Last Sale</TableHead>
            <TableHead>Difference</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {platformPrices.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No price data available
              </TableCell>
            </TableRow>
          ) : (
            platformPrices.map((price) => {
              const ask = price.lowestAsk
                ? parseFloat(price.lowestAsk.toString())
                : undefined;
              const diff = ask ? calculateDifference(ask) : { text: 'N/A', className: '' };

              return (
                <TableRow key={price.id}>
                  <TableCell className="font-medium capitalize">
                    {price.platform}
                  </TableCell>
                  <TableCell>{formatCurrency(ask)}</TableCell>
                  <TableCell>
                    {formatCurrency(
                      price.highestBid
                        ? parseFloat(price.highestBid.toString())
                        : undefined
                    )}
                  </TableCell>
                  <TableCell>
                    {formatCurrency(
                      price.lastSale
                        ? parseFloat(price.lastSale.toString())
                        : undefined
                    )}
                  </TableCell>
                  <TableCell className={diff.className}>{diff.text}</TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
