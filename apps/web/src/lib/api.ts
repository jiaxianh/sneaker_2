import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Sneaker {
  styleId: string;
  brand: string;
  name: string;
  colorway?: string;
  retailPrice?: number;
  imageUrl?: string;
  lowestResellPrice?: number;
  resellLinks?: any;
}

export interface Price {
  id: string;
  platform: string;
  size: string;
  lowestAsk?: number;
  highestBid?: number;
  lastSale?: number;
  recordedAt: string;
}

export interface ArbitrageOpportunity {
  sneaker: {
    id: string;
    styleId: string;
    name: string;
    brand: string;
    imageUrl?: string;
  };
  size: string;
  buyPlatform: string;
  buyPrice: number;
  buyNetPrice: number;
  sellPlatform: string;
  sellPrice: number;
  sellNetPrice: number;
  profit: number;
  profitMargin: number;
  recordedAt: string;
}

export const sneakersApi = {
  search: async (query: string): Promise<Sneaker[]> => {
    const response = await api.get('/api/sneakers/search', { params: { q: query } });
    return response.data;
  },

  getByStyleId: async (styleId: string) => {
    const response = await api.get(`/api/sneakers/${styleId}`);
    return response.data;
  },

  getPrices: async (styleId: string) => {
    const response = await api.get(`/api/sneakers/${styleId}/prices`);
    return response.data;
  },

  track: async (styleId: string) => {
    const response = await api.post(`/api/sneakers/${styleId}/track`);
    return response.data;
  },
};

export const pricesApi = {
  getHistory: async (sneakerId: string, days: number = 30): Promise<Price[]> => {
    const response = await api.get(`/api/prices/sneaker/${sneakerId}`, {
      params: { days },
    });
    return response.data;
  },

  getLatest: async (sneakerId: string): Promise<Price[]> => {
    const response = await api.get(`/api/prices/sneaker/${sneakerId}/latest`);
    return response.data;
  },
};

export const arbitrageApi = {
  getOpportunities: async (
    size?: string,
    minProfit?: number
  ): Promise<ArbitrageOpportunity[]> => {
    const response = await api.get('/api/arbitrage', {
      params: { size, minProfit },
    });
    return response.data;
  },
};

export default api;
