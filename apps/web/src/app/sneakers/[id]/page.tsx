'use client';

import { use } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PriceTable } from '@/components/PriceTable';
import { PriceChart } from '@/components/PriceChart';
import { sneakersApi, pricesApi } from '@/lib/api';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';

export default function SneakerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const styleId = resolvedParams.id;

  const { data: sneaker, isLoading: sneakerLoading } = useQuery({
    queryKey: ['sneaker', styleId],
    queryFn: () => sneakersApi.getByStyleId(styleId),
    enabled: !!styleId,
  });

  const { data: prices, isLoading: pricesLoading } = useQuery({
    queryKey: ['prices', styleId],
    queryFn: () => pricesApi.getHistory(styleId, 30),
    enabled: !!sneaker?.id,
  });

  const trackMutation = useMutation({
    mutationFn: () => sneakersApi.track(styleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sneaker', styleId] });
    },
  });

  if (sneakerLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!sneaker) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-8">
          <p className="text-muted-foreground mb-4">Sneaker not found</p>
          <Button onClick={() => router.push('/search')}>Search Sneakers</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div>
          {sneaker.imageUrl && (
            <div className="relative w-full h-96 mb-4">
              <Image
                src={sneaker.imageUrl}
                alt={sneaker.name}
                fill
                className="object-contain rounded-lg"
              />
            </div>
          )}
        </div>
        <div>
          <h1 className="text-4xl font-bold mb-2">{sneaker.name}</h1>
          <p className="text-muted-foreground mb-4">
            {sneaker.brand} • {sneaker.styleId}
          </p>
          {sneaker.colorway && (
            <p className="text-muted-foreground mb-4">Colorway: {sneaker.colorway}</p>
          )}
          {sneaker.retailPrice && (
            <p className="text-lg mb-4">
              Retail Price: ${parseFloat(sneaker.retailPrice.toString())}
            </p>
          )}
          <Button
            onClick={() => trackMutation.mutate()}
            disabled={trackMutation.isPending}
          >
            {trackMutation.isPending ? 'Tracking...' : 'Track This Sneaker'}
          </Button>
        </div>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Price Comparison</CardTitle>
          <CardDescription>Current prices across platforms</CardDescription>
        </CardHeader>
        <CardContent>
          {pricesLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading prices...</div>
          ) : prices && prices.length > 0 ? (
            <PriceTable prices={prices} />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No price data available. Prices will appear after tracking and collection.
            </div>
          )}
        </CardContent>
      </Card>

      {prices && prices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Price History</CardTitle>
            <CardDescription>Price trends over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <PriceChart prices={prices} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
