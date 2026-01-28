'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { sneakersApi, type Sneaker } from '@/lib/api';
import Image from 'next/image';
import { Search } from 'lucide-react';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: results, isLoading } = useQuery({
    queryKey: ['sneaker-search', searchTerm],
    queryFn: () => sneakersApi.search(searchTerm),
    enabled: searchTerm.length > 0,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchTerm(query.trim());
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Search Sneakers</h1>
        <p className="text-muted-foreground">
          Search by name, style ID, or brand
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="e.g., Jordan 4 Bred, DH6927-061"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1"
          />
          <Button type="submit">
            <Search className="mr-2 h-4 w-4" />
            Search
          </Button>
        </div>
      </form>

      {isLoading && (
        <div className="text-center py-8 text-muted-foreground">
          Searching...
        </div>
      )}

      {results && results.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map((sneaker: Sneaker) => (
            <Link key={sneaker.styleId} href={`/sneakers/${sneaker.styleId}`}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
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
                  <h3 className="font-semibold mb-1">{sneaker.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {sneaker.brand} • {sneaker.styleId}
                  </p>
                  {sneaker.colorway && (
                    <p className="text-xs text-muted-foreground mb-2">
                      {sneaker.colorway}
                    </p>
                  )}
                  {sneaker.retailPrice && (
                    <p className="text-sm font-medium">
                      Retail: ${sneaker.retailPrice}
                    </p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {searchTerm && results && results.length === 0 && !isLoading && (
        <div className="text-center py-8 text-muted-foreground">
          No results found for &quot;{searchTerm}&quot;
        </div>
      )}
    </div>
  );
}
