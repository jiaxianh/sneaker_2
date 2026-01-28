'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { arbitrageApi } from '@/lib/api';
import { ArbitrageCard } from '@/components/ArbitrageCard';
import { TrendingUp } from 'lucide-react';

export default function ArbitragePage() {
  const [minProfit, setMinProfit] = useState('10');
  const [size, setSize] = useState('ALL');

  const { data: opportunities, isLoading } = useQuery({
    queryKey: ['arbitrage', size, minProfit],
    queryFn: () => arbitrageApi.getOpportunities(size, parseFloat(minProfit)),
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="h-8 w-8" />
          <h1 className="text-4xl font-bold">Arbitrage Opportunities</h1>
        </div>
        <p className="text-muted-foreground">
          Find profitable price differences across platforms
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Minimum Profit ($)</label>
              <Input
                type="number"
                value={minProfit}
                onChange={(e) => setMinProfit(e.target.value)}
                placeholder="10"
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Size</label>
              <Input
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="ALL"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="text-center py-8 text-muted-foreground">
          Loading opportunities...
        </div>
      )}

      {opportunities && opportunities.length > 0 ? (
        <div className="space-y-4">
          {opportunities.map((opportunity, index) => (
            <ArbitrageCard key={index} opportunity={opportunity} />
          ))}
        </div>
      ) : (
        !isLoading && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No arbitrage opportunities found with current filters.
            </CardContent>
          </Card>
        )
      )}
    </div>
  );
}
