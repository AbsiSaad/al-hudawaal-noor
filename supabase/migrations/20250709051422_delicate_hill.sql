/*
  # إضافة حقول جديدة لجدول الأشرطة

  1. حقول الروابط الجديدة
    - `source_link` (رابط المصدر - دعوتنا أولاً)
    - `raw_link` (رابط الخام - قوقل درايف المشروع)
    - `ready_link` (رابط الجاهز - قوقل درايف المشروع)

  2. حقول التحليل والمعالجة
    - `material_classification` (التقسيم الموضوعي للمادة)
    - `noise_type` (نوع الشوشرة)
    - `duration_after_study` (طول المادة بعد الدراسة)
    - `duration_after_editing` (طول المادة بعد التحرير الصوتي)
    - `study_assignee` (المكلف بالدراسة)
    - `editing_assignee` (المكلف بالتحرير الصوتي)
    - `broadcast_evaluation` (التقييم من ناحية إمكانية البث)
    - `has_content_markers` (يوجد ماركات تحتاج إزالة محتوى)
    - `has_markers` (يوجد ماركات)
    - `main_topic` (أغلب الصوتية تتحدث عن)
    - `material_rating` (تقييم المادة من 1 إلى 5)

  3. الفهارس
    - إضافة فهارس للحقول الجديدة لتحسين الأداء
*/

-- إضافة الحقول الجديدة
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS source_link text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS raw_link text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS ready_link text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS material_classification text[] DEFAULT '{}';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS noise_type text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS duration_after_study text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS duration_after_editing text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS study_assignee text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS editing_assignee text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS broadcast_evaluation text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS has_content_markers boolean DEFAULT false;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS has_markers boolean DEFAULT false;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS main_topic text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS material_rating integer DEFAULT 0;

-- إضافة فهارس للحقول الجديدة
CREATE INDEX IF NOT EXISTS idx_tapes_noise_type ON tapes(noise_type);
CREATE INDEX IF NOT EXISTS idx_tapes_broadcast_evaluation ON tapes(broadcast_evaluation);
CREATE INDEX IF NOT EXISTS idx_tapes_material_rating ON tapes(material_rating);
CREATE INDEX IF NOT EXISTS idx_tapes_study_assignee ON tapes(study_assignee);
CREATE INDEX IF NOT EXISTS idx_tapes_editing_assignee ON tapes(editing_assignee);
CREATE INDEX IF NOT EXISTS idx_tapes_material_classification ON tapes USING GIN(material_classification);

-- إضافة قيود للتحقق من صحة البيانات
ALTER TABLE tapes ADD CONSTRAINT check_material_rating 
  CHECK (material_rating >= 0 AND material_rating <= 5);