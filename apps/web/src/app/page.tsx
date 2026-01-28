'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { sneakersApi } from '@/lib/api';
import Image from 'next/image';

export default function Dashboard() {
  const { data: sneakers, isLoading } = useQuery({
    queryKey: ['tracked-sneakers'],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/sneakers`);
      if (!response.ok) return [];
      return response.json();
    },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Sneaker Price Monitor</h1>
        <p className="text-muted-foreground">
          Track prices across StockX, GOAT, and FlightClub
        </p>
      </div>

      <div className="mb-6 flex gap-4">
        <Link href="/search">
          <Button>Search Sneakers</Button>
        </Link>
        <Link href="/arbitrage">
          <Button variant="outline">View Arbitrage Opportunities</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tracked Sneakers</CardTitle>
          <CardDescription>
            Sneakers you're monitoring for price changes
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading...
            </div>
          ) : sneakers && sneakers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sneakers.map((sneaker: any) => (
                <Link key={sneaker.id} href={`/sneakers/${sneaker.styleId}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      {sneaker.imageUrl && (
                        <div className="relative w-full h-48 mb-4">
                          <Image
                            src={sneaker.imageUrl}
                            alt={sneaker.name}
                            fill
                            className="object-contain rounded"
                          />
                        </div>
                      )}
                      <h3 className="font-semibold">{sneaker.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {sneaker.brand} • {sneaker.styleId}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p className="mb-4">No tracked sneakers yet.</p>
              <Link href="/search">
                <Button>Start Tracking</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
