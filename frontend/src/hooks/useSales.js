import { useState, useCallback } from 'react';
import { getSales, createSale, cancelSale } from '../services/saleService';

export const useSales = () => {
  const [loading, setLoading] = useState(false);
  const [ventas, setVentas] = useState([]);

  const load = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const data = await getSales(params);
      setVentas(data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  return { ventas, loading, load };
};
