import { useState, useEffect } from 'react';
import { 
  Favorite, 
  FavoriteCollection, 
  FavoriteFilters,
  CreateFavoriteData,
  UpdateFavoriteData,
  CreateCollectionData,
  UpdateCollectionData,
  FavoriteStats
} from '../types/Favorites';
import { favoritesService } from '../services/favoritesService';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [collections, setCollections] = useState<FavoriteCollection[]>([]);
  const [stats, setStats] = useState<FavoriteStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadFavorites();
    loadCollections();
    loadStats();
  }, []);

  const loadFavorites = async (filters?: FavoriteFilters) => {
    try {
      setLoading(true);
      setError(null);
      const data = await favoritesService.getUserFavorites(filters);
      setFavorites(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في تحميل المفضلة');
    } finally {
      setLoading(false);
    }
  };

  const loadCollections = async () => {
    try {
      const data = await favoritesService.getUserCollections();
      setCollections(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في تحميل المجموعات');
    }
  };

  const loadStats = async () => {
    try {
      const data = await favoritesService.getFavoriteStats();
      setStats(data);
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const addToFavorites = async (data: CreateFavoriteData) => {
    try {
      const favorite = await favoritesService.addToFavorites(data);
      setFavorites(prev => [favorite, ...prev]);
      await loadStats(); // تحديث الإحصائيات
      return favorite;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في إضافة المفضلة');
      throw err;
    }
  };

  const removeFromFavorites = async (tapeId: string) => {
    try {
      await favoritesService.removeFromFavorites(tapeId);
      setFavorites(prev => prev.filter(f => f.tape_id !== tapeId));
      await loadStats(); // تحديث الإحصائيات
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في إزالة المفضلة');
      throw err;
    }
  };

  const updateFavorite = async (favoriteId: string, data: UpdateFavoriteData) => {
    try {
      const updated = await favoritesService.updateFavorite(favoriteId, data);
      setFavorites(prev => prev.map(f => f.id === favoriteId ? updated : f));
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في تحديث المفضلة');
      throw err;
    }
  };

  const isFavorite = async (tapeId: string): Promise<boolean> => {
    try {
      return await favoritesService.isFavorite(tapeId);
    } catch (err) {
      return false;
    }
  };

  const createCollection = async (data: CreateCollectionData) => {
    try {
      const collection = await favoritesService.createCollection(data);
      setCollections(prev => [collection, ...prev]);
      await loadStats(); // تحديث الإحصائيات
      return collection;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في إنشاء المجموعة');
      throw err;
    }
  };

  const updateCollection = async (collectionId: string, data: UpdateCollectionData) => {
    try {
      const updated = await favoritesService.updateCollection(collectionId, data);
      setCollections(prev => prev.map(c => c.id === collectionId ? updated : c));
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في تحديث المجموعة');
      throw err;
    }
  };

  const deleteCollection = async (collectionId: string) => {
    try {
      await favoritesService.deleteCollection(collectionId);
      setCollections(prev => prev.filter(c => c.id !== collectionId));
      await loadStats(); // تحديث الإحصائيات
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في حذف المجموعة');
      throw err;
    }
  };

  const addToCollection = async (collectionId: string, favoriteId: string) => {
    try {
      await favoritesService.addToCollection(collectionId, favoriteId);
      await loadCollections(); // إعادة تحميل المجموعات لتحديث العدد
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في إضافة العنصر للمجموعة');
      throw err;
    }
  };

  const removeFromCollection = async (collectionId: string, favoriteId: string) => {
    try {
      await favoritesService.removeFromCollection(collectionId, favoriteId);
      await loadCollections(); // إعادة تحميل المجموعات لتحديث العدد
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في إزالة العنصر من المجموعة');
      throw err;
    }
  };

  const bulkAddToFavorites = async (tapeIds: string[]) => {
    try {
      const newFavorites = await favoritesService.bulkAddToFavorites(tapeIds);
      setFavorites(prev => [...newFavorites, ...prev]);
      await loadStats(); // تحديث الإحصائيات
      return newFavorites;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في إضافة المفضلة');
      throw err;
    }
  };

  const bulkRemoveFromFavorites = async (tapeIds: string[]) => {
    try {
      await favoritesService.bulkRemoveFromFavorites(tapeIds);
      setFavorites(prev => prev.filter(f => !tapeIds.includes(f.tape_id)));
      await loadStats(); // تحديث الإحصائيات
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في إزالة المفضلة');
      throw err;
    }
  };

  return {
    favorites,
    collections,
    stats,
    loading,
    error,
    loadFavorites,
    loadCollections,
    addToFavorites,
    removeFromFavorites,
    updateFavorite,
    isFavorite,
    createCollection,
    updateCollection,
    deleteCollection,
    addToCollection,
    removeFromCollection,
    bulkAddToFavorites,
    bulkRemoveFromFavorites
  };
};