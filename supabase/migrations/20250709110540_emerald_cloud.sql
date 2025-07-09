/*
  # إضافة نظام المفضلة للأشرطة

  1. New Tables
    - `favorites`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `tape_id` (uuid, foreign key to tapes)
      - `notes` (text, optional user notes)
      - `tags` (text[], custom tags)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `favorite_collections`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `name` (text, collection name)
      - `description` (text, optional description)
      - `color` (text, collection color)
      - `is_public` (boolean, public/private)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `favorite_collection_items`
      - `id` (uuid, primary key)
      - `collection_id` (uuid, foreign key to favorite_collections)
      - `favorite_id` (uuid, foreign key to favorites)
      - `order_index` (integer, for sorting)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own favorites
    - Add policies for public collections viewing

  3. Indexes
    - Add indexes for performance optimization
*/

-- إنشاء جدول المفضلة
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tape_id uuid REFERENCES tapes(id) ON DELETE CASCADE NOT NULL,
  notes text DEFAULT '',
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, tape_id)
);

-- إنشاء جدول مجموعات المفضلة
CREATE TABLE IF NOT EXISTS favorite_collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  color text DEFAULT 'blue',
  is_public boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إنشاء جدول عناصر مجموعات المفضلة
CREATE TABLE IF NOT EXISTS favorite_collection_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid REFERENCES favorite_collections(id) ON DELETE CASCADE NOT NULL,
  favorite_id uuid REFERENCES favorites(id) ON DELETE CASCADE NOT NULL,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(collection_id, favorite_id)
);

-- تفعيل RLS
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorite_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorite_collection_items ENABLE ROW LEVEL SECURITY;

-- سياسات المفضلة
CREATE POLICY "Users can manage own favorites"
  ON favorites
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- سياسات مجموعات المفضلة
CREATE POLICY "Users can manage own collections"
  ON favorite_collections
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view public collections"
  ON favorite_collections
  FOR SELECT
  TO authenticated
  USING (is_public = true OR auth.uid() = user_id);

-- سياسات عناصر مجموعات المفضلة
CREATE POLICY "Users can manage own collection items"
  ON favorite_collection_items
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM favorite_collections fc 
      WHERE fc.id = collection_id AND fc.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM favorite_collections fc 
      WHERE fc.id = collection_id AND fc.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view public collection items"
  ON favorite_collection_items
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM favorite_collections fc 
      WHERE fc.id = collection_id AND (fc.is_public = true OR fc.user_id = auth.uid())
    )
  );

-- الفهارس لتحسين الأداء
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites (user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_tape_id ON favorites (tape_id);
CREATE INDEX IF NOT EXISTS idx_favorites_created_at ON favorites (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_favorites_tags ON favorites USING gin (tags);

CREATE INDEX IF NOT EXISTS idx_favorite_collections_user_id ON favorite_collections (user_id);
CREATE INDEX IF NOT EXISTS idx_favorite_collections_public ON favorite_collections (is_public, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_favorite_collection_items_collection ON favorite_collection_items (collection_id, order_index);
CREATE INDEX IF NOT EXISTS idx_favorite_collection_items_favorite ON favorite_collection_items (favorite_id);

-- دالة تحديث updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- تريجرز لتحديث updated_at
CREATE TRIGGER update_favorites_updated_at
    BEFORE UPDATE ON favorites
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_favorite_collections_updated_at
    BEFORE UPDATE ON favorite_collections
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();