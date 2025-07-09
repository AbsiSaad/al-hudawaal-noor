import { supabase, handleSupabaseError } from '../lib/supabase';
import { 
  Favorite, 
  FavoriteCollection, 
  FavoriteCollectionItem,
  FavoriteFilters,
  CreateFavoriteData,
  UpdateFavoriteData,
  CreateCollectionData,
  UpdateCollectionData,
  FavoriteStats
} from '../types/Favorites';

export const favoritesService = {
  // ===== FAVORITES MANAGEMENT =====
  
  // إضافة شريط للمفضلة
  async addToFavorites(data: CreateFavoriteData): Promise<Favorite> {
    try {
      // الحصول على المستخدم الحالي
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('User not authenticated');
      }

      const { data: favorite, error } = await supabase
        .from('favorites')
        .insert({
          user_id: user.id,
          tape_id: data.tape_id,
          notes: data.notes || '',
          tags: data.tags || []
        })
        .select(`
          *,
          tape:tapes(*)
        `)
        .single();

      if (error) throw error;
      return favorite;
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // إزالة شريط من المفضلة
  async removeFromFavorites(tapeId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('tape_id', tapeId);

      if (error) throw error;
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // تحديث مفضلة
  async updateFavorite(favoriteId: string, data: UpdateFavoriteData): Promise<Favorite> {
    try {
      const { data: favorite, error } = await supabase
        .from('favorites')
        .update(data)
        .eq('id', favoriteId)
        .select(`
          *,
          tape:tapes(*)
        `)
        .single();

      if (error) throw error;
      return favorite;
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // الحصول على جميع المفضلة للمستخدم
  async getUserFavorites(filters?: FavoriteFilters): Promise<Favorite[]> {
    try {
      let query = supabase
        .from('favorites')
        .select(`
          *,
          tape:tapes(*)
        `)
        .order('created_at', { ascending: false });

      // تطبيق الفلاتر
      if (filters?.search) {
        query = query.or(`notes.ilike.%${filters.search}%,tape.tape_number.ilike.%${filters.search}%`);
      }

      if (filters?.tags && filters.tags.length > 0) {
        query = query.overlaps('tags', filters.tags);
      }

      if (filters?.date_from) {
        query = query.gte('created_at', filters.date_from);
      }

      if (filters?.date_to) {
        query = query.lte('created_at', filters.date_to);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    } catch (error) {
      handleSupabaseError(error);
      return [];
    }
  },

  // التحقق من وجود شريط في المفضلة
  async isFavorite(tapeId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('id')
        .eq('tape_id', tapeId)
        .maybeSingle();

      if (error) throw error;
      return !!data;
    } catch (error) {
      handleSupabaseError(error);
      return false;
    }
  },

  // الحصول على مفضلة بواسطة tape_id
  async getFavoriteByTapeId(tapeId: string): Promise<Favorite | null> {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select(`
          *,
          tape:tapes(*)
        `)
        .eq('tape_id', tapeId)
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (error) {
      handleSupabaseError(error);
      return null;
    }
  },

  // ===== COLLECTIONS MANAGEMENT =====

  // إنشاء مجموعة جديدة
  async createCollection(data: CreateCollectionData): Promise<FavoriteCollection> {
    try {
      const { data: collection, error } = await supabase
        .from('favorite_collections')
        .insert({
          name: data.name,
          description: data.description || '',
          color: data.color || 'blue',
          is_public: data.is_public || false
        })
        .select()
        .single();

      if (error) throw error;
      return collection;
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // تحديث مجموعة
  async updateCollection(collectionId: string, data: UpdateCollectionData): Promise<FavoriteCollection> {
    try {
      const { data: collection, error } = await supabase
        .from('favorite_collections')
        .update(data)
        .eq('id', collectionId)
        .select()
        .single();

      if (error) throw error;
      return collection;
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // حذف مجموعة
  async deleteCollection(collectionId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('favorite_collections')
        .delete()
        .eq('id', collectionId);

      if (error) throw error;
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // الحصول على جميع مجموعات المستخدم
  async getUserCollections(): Promise<FavoriteCollection[]> {
    try {
      const { data, error } = await supabase
        .from('favorite_collections')
        .select(`
          *,
          items:favorite_collection_items(count)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // حساب عدد العناصر لكل مجموعة
      return (data || []).map(collection => ({
        ...collection,
        items_count: collection.items?.[0]?.count || 0
      }));
    } catch (error) {
      handleSupabaseError(error);
      return [];
    }
  },

  // الحصول على مجموعة مع عناصرها
  async getCollectionWithItems(collectionId: string): Promise<FavoriteCollection | null> {
    try {
      const { data, error } = await supabase
        .from('favorite_collections')
        .select(`
          *,
          items:favorite_collection_items(
            *,
            favorite:favorites(
              *,
              tape:tapes(*)
            )
          )
        `)
        .eq('id', collectionId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      handleSupabaseError(error);
      return null;
    }
  },

  // إضافة مفضلة إلى مجموعة
  async addToCollection(collectionId: string, favoriteId: string): Promise<FavoriteCollectionItem> {
    try {
      // الحصول على أعلى order_index
      const { data: maxOrder } = await supabase
        .from('favorite_collection_items')
        .select('order_index')
        .eq('collection_id', collectionId)
        .order('order_index', { ascending: false })
        .limit(1)
        .maybeSingle();

      const nextOrder = (maxOrder?.order_index || 0) + 1;

      const { data: item, error } = await supabase
        .from('favorite_collection_items')
        .insert({
          collection_id: collectionId,
          favorite_id: favoriteId,
          order_index: nextOrder
        })
        .select()
        .single();

      if (error) throw error;
      return item;
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // إزالة مفضلة من مجموعة
  async removeFromCollection(collectionId: string, favoriteId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('favorite_collection_items')
        .delete()
        .eq('collection_id', collectionId)
        .eq('favorite_id', favoriteId);

      if (error) throw error;
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // إعادة ترتيب عناصر المجموعة
  async reorderCollectionItems(collectionId: string, itemOrders: Array<{ id: string; order_index: number }>): Promise<void> {
    try {
      const updates = itemOrders.map(item => 
        supabase
          .from('favorite_collection_items')
          .update({ order_index: item.order_index })
          .eq('id', item.id)
      );

      await Promise.all(updates);
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // ===== STATISTICS =====

  // الحصول على إحصائيات المفضلة
  async getFavoriteStats(): Promise<FavoriteStats> {
    try {
      // إجمالي المفضلة
      const { count: totalFavorites } = await supabase
        .from('favorites')
        .select('*', { count: 'exact', head: true });

      // إجمالي المجموعات
      const { count: totalCollections } = await supabase
        .from('favorite_collections')
        .select('*', { count: 'exact', head: true });

      // الحصول على جميع المفضلة مع التصنيفات والتاجز
      const { data: favorites } = await supabase
        .from('favorites')
        .select(`
          tags,
          tape:tapes(category)
        `);

      // حساب أكثر التاجز استخداماً
      const allTags = (favorites || []).flatMap(f => f.tags || []);
      const tagCounts = allTags.reduce((acc, tag) => {
        acc[tag] = (acc[tag] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const mostUsedTags = Object.entries(tagCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([tag, count]) => ({ tag, count }));

      // حساب التصنيفات المفضلة
      const favoriteCategories = (favorites || []).reduce((acc, f) => {
        const category = f.tape?.category;
        if (category) {
          acc[category] = (acc[category] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

      // النشاط الأخير (آخر 7 أيام)
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const { count: recentActivity } = await supabase
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', weekAgo.toISOString());

      return {
        total_favorites: totalFavorites || 0,
        total_collections: totalCollections || 0,
        most_used_tags: mostUsedTags,
        recent_activity: recentActivity || 0,
        favorite_categories: favoriteCategories
      };
    } catch (error) {
      handleSupabaseError(error);
      return {
        total_favorites: 0,
        total_collections: 0,
        most_used_tags: [],
        recent_activity: 0,
        favorite_categories: {}
      };
    }
  },

  // ===== BULK OPERATIONS =====

  // إضافة عدة أشرطة للمفضلة
  async bulkAddToFavorites(tapeIds: string[]): Promise<Favorite[]> {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .insert(
          tapeIds.map(tapeId => ({
            tape_id: tapeId,
            notes: '',
            tags: []
          }))
        )
        .select(`
          *,
          tape:tapes(*)
        `);

      if (error) throw error;
      return data || [];
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // إزالة عدة أشرطة من المفضلة
  async bulkRemoveFromFavorites(tapeIds: string[]): Promise<void> {
    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .in('tape_id', tapeIds);

      if (error) throw error;
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // نسخ مجموعة
  async duplicateCollection(collectionId: string, newName: string): Promise<FavoriteCollection> {
    try {
      // الحصول على المجموعة الأصلية
      const original = await this.getCollectionWithItems(collectionId);
      if (!original) throw new Error('Collection not found');

      // إنشاء مجموعة جديدة
      const newCollection = await this.createCollection({
        name: newName,
        description: original.description,
        color: original.color,
        is_public: false
      });

      // نسخ العناصر
      if (original.items && original.items.length > 0) {
        const items = original.items.map((item, index) => ({
          collection_id: newCollection.id,
          favorite_id: item.favorite_id,
          order_index: index
        }));

        await supabase
          .from('favorite_collection_items')
          .insert(items);
      }

      return newCollection;
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  }
};