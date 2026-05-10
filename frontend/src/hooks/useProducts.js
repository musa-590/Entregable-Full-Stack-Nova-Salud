import { useState, useCallback } from 'react';
import { getProducts, searchProducts, createProduct, updateProduct, deleteProduct, updateStock } from '../services/productService';

export const useProducts = () => {
  const [loading, setLoading] = useState(false);
  const [productos, setProductos] = useState([]);

  const load = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const data = await getProducts(params);
      setProductos(data.productos || []);
    } finally {
      setLoading(false);
    }
  }, []);

  return { productos, loading, load };
};
