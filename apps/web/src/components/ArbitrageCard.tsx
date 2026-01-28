'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArbitrageOpportunity } from '@/lib/api';
import Image from 'next/image';
import { TrendingUp } from 'lucide-react';

interface ArbitrageCardProps {
  opportunity: ArbitrageOpportunity;
}

export function ArbitrageCard({ opportunity }: ArbitrageCardProps) {
  const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

  return (
    <Link href={`/sneakers/${opportunity.sneaker.styleId}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardHeader>
          <div className="flex items-start gap-4">
            {opportunity.sneaker.imageUrl && (
              <div className="relative w-20 h-20 flex-shrink-0">
                <Image
                  src={opportunity.sneaker.imageUrl}
                  alt={opportunity.sneaker.name}
                  fill
                  className="object-contain rounded"
                />
              </div>
            )}
            <div className="flex-1">
              <CardTitle className="text-lg">{opportunity.sneaker.name}</CardTitle>
              <CardDescription>
                {opportunity.sneaker.brand} • Size: {opportunity.size}
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-green-600 font-semibold">
                <TrendingUp className="h-4 w-4" />
                {formatCurrency(opportunity.profit)}
              </div>
              <div className="text-sm text-muted-foreground">
                {opportunity.profitMargin.toFixed(1)}% margin
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground mb-1">Buy on</div>
              <div className="font-medium capitalize">{opportunity.buyPlatform}</div>
              <div className="text-muted-foreground">
                {formatCurrency(opportunity.buyPrice)} →{' '}
                {formatCurrency(opportunity.buyNetPrice)} net
              </div>
            </div>
            <div>
              <div className="text-muted-foreground mb-1">Sell on</div>
              <div className="font-medium capitalize">{opportunity.sellPlatform}</div>
              <div className="text-muted-foreground">
                {formatCurrency(opportunity.sellPrice)} →{' '}
                {formatCurrency(opportunity.sellNetPrice)} net
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
