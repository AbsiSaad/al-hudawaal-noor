/*
  # إنشاء جدول سجل النشاط

  1. جدول جديد
    - `activity_log`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `action_type` (text) - نوع العملية
      - `resource_type` (text) - نوع المورد
      - `resource_id` (text) - معرف المورد
      - `details` (jsonb) - تفاصيل إضافية
      - `ip_address` (text) - عنوان IP
      - `user_agent` (text) - معلومات المتصفح
      - `created_at` (timestamp)

  2. الأمان
    - تفعيل RLS على جدول `activity_log`
    - إضافة سياسة للمستخدمين المصرح لهم لقراءة سجلهم فقط
    - إضافة سياسة للإدراج التلقائي

  3. الفهارس
    - فهرس على `user_id` و `created_at`
    - فهرس على `action_type`
    - فهرس على `resource_type`
*/

CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  action_type text NOT NULL,
  resource_type text NOT NULL,
  resource_id text,
  details jsonb DEFAULT '{}',
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- تفعيل RLS
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- سياسة للقراءة - المستخدمون يمكنهم قراءة سجلهم فقط
CREATE POLICY "Users can read own activity log"
  ON activity_log
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- سياسة للإدراج - المستخدمون يمكنهم إدراج أنشطتهم
CREATE POLICY "Users can insert own activity log"
  ON activity_log
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- الفهارس لتحسين الأداء
CREATE INDEX IF NOT EXISTS idx_activity_log_user_created 
  ON activity_log (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_log_action_type 
  ON activity_log (action_type);

CREATE INDEX IF NOT EXISTS idx_activity_log_resource_type 
  ON activity_log (resource_type);

CREATE INDEX IF NOT EXISTS idx_activity_log_created_at 
  ON activity_log (created_at DESC);