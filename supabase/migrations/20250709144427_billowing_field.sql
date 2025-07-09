/*
  # إضافة الحقول الشاملة لجدول الأشرطة

  1. البيانات العامة (15 حقل)
    - رقم الشريط الخام
    - رابط مصدر الأشرطة في شبكة الانترنت
    - الطول الكلي
    - تم تعبئة البيانات العامة من قبل
    - أصل السلسلة
    - جودة الشريط عموما
    - يوجد ترقيم صوتي
    - مصدر المادة الصوتية
    - تاريخ تسجيل المجلس في حياة الشيخ
    - مكان تسجيل المجلس
    - تاريخ نشر الشريط عبر الانترنت للناس
    - فهرس الشريط او التقسيمات العامة
    - التفريغ النصي لكامل الشريط
    - العنوان

  2. دراسة المادة الصوتية (19 حقل)
    - رابط المادة المدروسة التابع للإذاعة
    - الطول الكلي بعد الدراسة
    - اسم المكلف بدراسة المادة الصوتية
    - امتداد الملف
    - عدد العينات
    - معدل البث
    - مستوى الدي بي
    - صوت الشيخ عموما
    - صوت السائل او المشارك
    - نوع التصنيف الذي يغلب على اكثر الشريط
    - نوع الفن الذي يغلب على الشريط
    - هل المتكلم الشيخ فقط ام يوجد اخرون
    - كم عدد المتكلمين مع الشيخ
    - من هو المشارك مع الشيخ في الكلام
    - ترقيمها في الجاهز
    - تصنيف المادة بعد دراستها
    - هذه المادة تصلح لان توضع ضمن فئة
    - ملاحظات بعد الدراسة الصوتية
    - توصيات بعد الدراسة الصوتية

  3. التحرير الصوتي (15 حقل)
    - رابط المادة المحررة صوتيا
    - الطول الكلي بعد التحرير الصوتي
    - اسم المكلف بتحرير المادة صوتيا
    - نوع الشوشرة
    - ثم إزالة الشوشرة
    - تم إضافة ماركات
    - تم وضع علامات تحتاج الى مراجعة وإزالة
    - المدة تحتاج الى استبدال السائل
    - السائل يمكن استبداله
    - مجلس الشيخ
    - عدد الأشرطة التي تتبع بعضها
    - صوت الشيخ بعد التحرير
    - اقتراح العنوان المناسب للمجلس
    - عدد المقاطع الصوتية المستخرجة
    - تم انشاء رقم ارشيفي

  4. البث المسموع (6 حقول)
    - رابط المادة الجاهزة للبث
    - الطول الكلي بعد اعدادها للبث
    - اسم المكلف باعتمادها كجاهز للبث
    - تم اعتمادها
    - تم ايقافها لأسباب وهي
    - الموسم الذي تلحق به
*/

-- البيانات العامة (General Data)
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS raw_tape_number text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS internet_source_link text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS total_duration text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS data_filled_by text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS series_origin text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS general_tape_quality integer DEFAULT 0;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS has_audio_numbering boolean DEFAULT false;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS audio_material_source text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS recording_date date;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS recording_location text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS internet_publish_date date;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS tape_index text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS full_transcription text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS original_title text DEFAULT '';

-- دراسة المادة الصوتية (Audio Material Study)
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS studied_material_link text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS duration_after_study_full text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS study_assignee_name text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS file_extension text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS sample_rate text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS bit_rate text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS db_level text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS sheikh_voice_quality text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS questioner_voice_quality text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS dominant_classification_type text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS dominant_art_type text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS is_sheikh_only_speaker boolean DEFAULT true;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS speakers_count text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS participant_with_sheikh text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS ready_numbering text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS material_classification_after_study text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS material_category_classification text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS study_notes text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS study_recommendations text DEFAULT '';

-- التحرير الصوتي (Audio Editing)
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS edited_material_link text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS duration_after_editing_full text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS editing_assignee_name text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS noise_type_detailed text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS noise_removal_status text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS markers_added boolean DEFAULT false;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS review_markers_added boolean DEFAULT false;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS needs_questioner_replacement boolean DEFAULT false;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS questioner_replacement_difficulty text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS sheikh_session_status text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS related_tapes_count integer DEFAULT 0;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS sheikh_voice_after_editing text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS suggested_session_title text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS extracted_clips_count integer DEFAULT 0;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS archive_work_number text DEFAULT '';

-- البث المسموع (Audio Broadcasting)
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS broadcast_ready_link text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS duration_with_intro text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS broadcast_approval_assignee text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS is_approved_for_broadcast boolean DEFAULT false;
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS suspension_reasons text DEFAULT '';
ALTER TABLE tapes ADD COLUMN IF NOT EXISTS seasonal_category text DEFAULT '';

-- إضافة قيود للتحقق من صحة البيانات
ALTER TABLE tapes ADD CONSTRAINT check_general_tape_quality 
  CHECK (general_tape_quality >= 0 AND general_tape_quality <= 5);

ALTER TABLE tapes ADD CONSTRAINT check_related_tapes_count 
  CHECK (related_tapes_count >= 0);

ALTER TABLE tapes ADD CONSTRAINT check_extracted_clips_count 
  CHECK (extracted_clips_count >= 0);

-- إضافة فهارس للحقول الجديدة المهمة
CREATE INDEX IF NOT EXISTS idx_tapes_raw_tape_number ON tapes(raw_tape_number);
CREATE INDEX IF NOT EXISTS idx_tapes_series_origin ON tapes(series_origin);
CREATE INDEX IF NOT EXISTS idx_tapes_general_tape_quality ON tapes(general_tape_quality);
CREATE INDEX IF NOT EXISTS idx_tapes_audio_material_source ON tapes(audio_material_source);
CREATE INDEX IF NOT EXISTS idx_tapes_recording_date ON tapes(recording_date);
CREATE INDEX IF NOT EXISTS idx_tapes_internet_publish_date ON tapes(internet_publish_date);
CREATE INDEX IF NOT EXISTS idx_tapes_study_assignee_name ON tapes(study_assignee_name);
CREATE INDEX IF NOT EXISTS idx_tapes_dominant_classification_type ON tapes(dominant_classification_type);
CREATE INDEX IF NOT EXISTS idx_tapes_dominant_art_type ON tapes(dominant_art_type);
CREATE INDEX IF NOT EXISTS idx_tapes_editing_assignee_name ON tapes(editing_assignee_name);
CREATE INDEX IF NOT EXISTS idx_tapes_material_classification_after_study ON tapes(material_classification_after_study);
CREATE INDEX IF NOT EXISTS idx_tapes_broadcast_approval_assignee ON tapes(broadcast_approval_assignee);
CREATE INDEX IF NOT EXISTS idx_tapes_is_approved_for_broadcast ON tapes(is_approved_for_broadcast);
CREATE INDEX IF NOT EXISTS idx_tapes_seasonal_category ON tapes(seasonal_category);

-- إضافة فهرس للبحث النصي في التفريغ الكامل
CREATE INDEX IF NOT EXISTS idx_tapes_full_transcription_search 
  ON tapes USING GIN(to_tsvector('arabic', full_transcription));

-- إضافة فهرس للبحث النصي في العنوان الأصلي
CREATE INDEX IF NOT EXISTS idx_tapes_original_title_search 
  ON tapes USING GIN(to_tsvector('arabic', original_title));