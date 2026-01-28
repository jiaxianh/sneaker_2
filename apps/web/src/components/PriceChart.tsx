'use client';

import { Price } from '@/lib/api';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface PriceChartProps {
  prices: Price[];
  selectedSize?: string;
}

export function PriceChart({ prices, selectedSize = 'ALL' }: PriceChartProps) {
  // Filter and group by platform and date
  const filteredPrices = prices.filter((p) => p.size === selectedSize);
  
  const platformData = new Map<string, Map<string, number>>();
  
  filteredPrices.forEach((price) => {
    const date = new Date(price.recordedAt).toLocaleDateString();
    if (!platformData.has(price.platform)) {
      platformData.set(price.platform, new Map());
    }
    const platformPrices = platformData.get(price.platform)!;
    const ask = price.lowestAsk ? parseFloat(price.lowestAsk.toString()) : null;
    if (ask && (!platformPrices.has(date) || ask < platformPrices.get(date)!)) {
      platformPrices.set(date, ask);
    }
  });

  // Combine data for chart
  const dates = new Set<string>();
  platformData.forEach((prices) => {
    prices.forEach((_, date) => dates.add(date));
  });

  const chartData = Array.from(dates)
    .sort()
    .map((date) => {
      const dataPoint: any = { date };
      platformData.forEach((prices, platform) => {
        dataPoint[platform] = prices.get(date) || null;
      });
      return dataPoint;
    });

  const colors: Record<string, string> = {
    stockx: '#8884d8',
    goat: '#82ca9d',
    flightclub: '#ffc658',
  };

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          {Array.from(platformData.keys()).map((platform) => (
            <Line
              key={platform}
              type="monotone"
              dataKey={platform}
              stroke={colors[platform] || '#8884d8'}
              strokeWidth={2}
              name={platform.charAt(0).toUpperCase() + platform.slice(1)}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
