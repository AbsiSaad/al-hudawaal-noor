export interface Favorite {
  id: string;
  user_id: string;
  tape_id: string;
  notes: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  // Relations
  tape?: any; // Will be populated with tape data
}

export interface FavoriteCollection {
  id: string;
  user_id: string;
  name: string;
  description: string;
  color: CollectionColor;
  is_public: boolean;
  created_at: string;
  updated_at: string;
  // Computed fields
  items_count?: number;
  items?: FavoriteCollectionItem[];
}

export interface FavoriteCollectionItem {
  id: string;
  collection_id: string;
  favorite_id: string;
  order_index: number;
  created_at: string;
  // Relations
  favorite?: Favorite;
}

export type CollectionColor = 
  | 'blue' 
  | 'emerald' 
  | 'purple' 
  | 'orange' 
  | 'rose' 
  | 'teal' 
  | 'indigo' 
  | 'amber';

export interface FavoriteFilters {
  search?: string;
  tags?: string[];
  collection_id?: string;
  date_from?: string;
  date_to?: string;
}

export interface CreateFavoriteData {
  tape_id: string;
  notes?: string;
  tags?: string[];
}

export interface UpdateFavoriteData {
  notes?: string;
  tags?: string[];
}

export interface CreateCollectionData {
  name: string;
  description?: string;
  color?: CollectionColor;
  is_public?: boolean;
}

export interface UpdateCollectionData {
  name?: string;
  description?: string;
  color?: CollectionColor;
  is_public?: boolean;
}

export interface FavoriteStats {
  total_favorites: number;
  total_collections: number;
  most_used_tags: Array<{ tag: string; count: number }>;
  recent_activity: number;
  favorite_categories: Record<string, number>;
}