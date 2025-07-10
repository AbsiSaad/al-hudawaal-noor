import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Save, AlertCircle, Check, FileText, Headphones, Edit3, Radio } from 'lucide-react';
import { Tape } from '../types/Tape';

interface TapeFormProps {
  onSubmit: (tape: Omit<Tape, 'id' | 'created_at' | 'updated_at'>) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const FORM_SECTIONS = [
  {
    id: 'general',
    title: 'البيانات العامة',
    description: 'المعلومات الأساسية للشريط',
    icon: FileText,
    color: 'bg-blue-500'
  },
  {
    id: 'study',
    title: 'دراسة المادة الصوتية',
    description: 'تحليل وتقييم المحتوى الصوتي',
    icon: Headphones,
    color: 'bg-green-500'
  },
  {
    id: 'editing',
    title: 'التحرير الصوتي',
    description: 'معالجة وتحرير الملف الصوتي',
    icon: Edit3,
    color: 'bg-orange-500'
  },
  {
    id: 'broadcast',
    title: 'البث المسموع',
    description: 'إعداد المادة للبث النهائي',
    icon: Radio,
    color: 'bg-purple-500'
  }
];

export const TapeForm: React.FC<TapeFormProps> = ({ onSubmit, onCancel, isLoading = false }) => {
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Tape>>({
    tape_number: '',
    duration: '',
    category: '',
    audio_quality: '',
    // Initialize all fields with default values
    raw_tape_number: '',
    internet_source_link: '',
    total_duration: '',
    data_filled_by: '',
    series_origin: '',
    general_tape_quality: 0,
    has_audio_numbering: false,
    audio_material_source: '',
    recording_date: null,
    recording_location: '',
    internet_publish_date: null,
    tape_index: '',
    full_transcription: '',
    original_title: '',
    studied_material_link: '',
    duration_after_study_full: '',
    study_assignee_name: '',
    file_extension: '',
    sample_rate: '',
    bit_rate: '',
    db_level: '',
    sheikh_voice_quality: '',
    questioner_voice_quality: '',
    dominant_classification_type: '',
    dominant_art_type: '',
    is_sheikh_only_speaker: true,
    speakers_count: '',
    participant_with_sheikh: '',
    ready_numbering: '',
    material_classification_after_study: '',
    material_category_classification: '',
    study_notes: '',
    study_recommendations: '',
    edited_material_link: '',
    duration_after_editing_full: '',
    editing_assignee_name: '',
    noise_type_detailed: '',
    noise_removal_status: '',
    markers_added: false,
    review_markers_added: false,
    needs_questioner_replacement: false,
    questioner_replacement_difficulty: '',
    sheikh_session_status: '',
    related_tapes_count: 0,
    sheikh_voice_after_editing: '',
    suggested_session_title: '',
    extracted_clips_count: 0,
    archive_work_number: '',
    broadcast_ready_link: '',
    duration_with_intro: '',
    broadcast_approval_assignee: '',
    is_approved_for_broadcast: false,
    suspension_reasons: '',
    seasonal_category: ''
  });

  const currentSection = FORM_SECTIONS[currentSectionIndex];

  const handleInputChange = (field: keyof Tape, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.tape_number?.trim()) {
      setError('رقم الشريط مطلوب');
      return;
    }
    
    if (!formData.duration?.trim()) {
      setError('مدة الشريط مطلوبة');
      return;
    }

    if (!formData.category?.trim()) {
      setError('فئة الشريط مطلوبة');
      return;
    }

    if (!formData.audio_quality?.trim()) {
      setError('جودة الصوت مطلوبة');
      return;
    }

    onSubmit(formData as Omit<Tape, 'id' | 'created_at' | 'updated_at'>);
  };

  const nextSection = () => {
    if (currentSectionIndex < FORM_SECTIONS.length - 1) {
      setCurrentSectionIndex(currentSectionIndex + 1);
    }
  };

  const prevSection = () => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex(currentSectionIndex - 1);
    }
  };

  const goToSection = (index: number) => {
    setCurrentSectionIndex(index);
  };

  const renderGeneralSection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            رقم الشريط *
          </label>
          <input
            type="text"
            value={formData.tape_number || ''}
            onChange={(e) => handleInputChange('tape_number', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="أدخل رقم الشريط"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            رقم الشريط الخام
          </label>
          <input
            type="text"
            value={formData.raw_tape_number || ''}
            onChange={(e) => handleInputChange('raw_tape_number', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="رقم الشريط الخام"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            مدة الشريط *
          </label>
          <input
            type="text"
            value={formData.duration || ''}
            onChange={(e) => handleInputChange('duration', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="00:00:00"
            pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            الطول الكلي
          </label>
          <input
            type="text"
            value={formData.total_duration || ''}
            onChange={(e) => handleInputChange('total_duration', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="00:00:00"
            pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            فئة الشريط *
          </label>
          <select
            value={formData.category || ''}
            onChange={(e) => handleInputChange('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="">اختر الفئة</option>
            <option value="فتاوى">فتاوى</option>
            <option value="محاضرات">محاضرات</option>
            <option value="دروس">دروس</option>
            <option value="مجالس">مجالس</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            جودة الصوت *
          </label>
          <select
            value={formData.audio_quality || ''}
            onChange={(e) => handleInputChange('audio_quality', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="">اختر الجودة</option>
            <option value="ممتازة">ممتازة</option>
            <option value="جيدة">جيدة</option>
            <option value="متوسطة">متوسطة</option>
            <option value="ضعيفة">ضعيفة</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            رابط مصدر الأشرطة في شبكة الانترنت
          </label>
          <input
            type="url"
            value={formData.internet_source_link || ''}
            onChange={(e) => handleInputChange('internet_source_link', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            تم تعبئة البيانات العامة من قبل
          </label>
          <input
            type="text"
            value={formData.data_filled_by || ''}
            onChange={(e) => handleInputChange('data_filled_by', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="الاسم الثلاثي"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            أصل السلسلة
          </label>
          <select
            value={formData.series_origin || ''}
            onChange={(e) => handleInputChange('series_origin', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">اختر أصل السلسلة</option>
            <option value="الإصدار الأول">الإصدار الأول</option>
            <option value="الإصدار الجديد">الإصدار الجديد</option>
            <option value="فتاوى جدة">فتاوى جدة</option>
            <option value="الفتاوى الإمارتية">الفتاوى الإمارتية</option>
            <option value="فتاوى عبر الهاتف">فتاوى عبر الهاتف</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            جودة الشريط عموما (1-5)
          </label>
          <select
            value={formData.general_tape_quality || 0}
            onChange={(e) => handleInputChange('general_tape_quality', parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={0}>غير محدد</option>
            <option value={1}>1 - ضعيف جداً</option>
            <option value={2}>2 - ضعيف</option>
            <option value={3}>3 - متوسط</option>
            <option value={4}>4 - جيد</option>
            <option value={5}>5 - ممتاز</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            يوجد ترقيم صوتي
          </label>
          <select
            value={formData.has_audio_numbering ? 'true' : 'false'}
            onChange={(e) => handleInputChange('has_audio_numbering', e.target.value === 'true')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="false">لا</option>
            <option value="true">نعم</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            مصدر المادة الصوتية
          </label>
          <select
            value={formData.audio_material_source || ''}
            onChange={(e) => handleInputChange('audio_material_source', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">اختر المصدر</option>
            <option value="موقع دعوتنا أولا">موقع دعوتنا أولا</option>
            <option value="اشرطة كاسيت من ليبيا">اشرطة كاسيت من ليبيا</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            تاريخ تسجيل المجلس في حياة الشيخ
          </label>
          <input
            type="date"
            value={formData.recording_date || ''}
            onChange={(e) => handleInputChange('recording_date', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            مكان تسجيل المجلس
          </label>
          <input
            type="text"
            value={formData.recording_location || ''}
            onChange={(e) => handleInputChange('recording_location', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="مكان التسجيل"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            تاريخ نشر الشريط عبر الانترنت للناس
          </label>
          <input
            type="date"
            value={formData.internet_publish_date || ''}
            onChange={(e) => handleInputChange('internet_publish_date', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          فهرس الشريط او التقسيمات العامة
        </label>
        <textarea
          value={formData.tape_index || ''}
          onChange={(e) => handleInputChange('tape_index', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="أدخل فهرس الشريط والتقسيمات العامة..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          التفريغ النصي لكامل الشريط
        </label>
        <textarea
          value={formData.full_transcription || ''}
          onChange={(e) => handleInputChange('full_transcription', e.target.value)}
          rows={8}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="أدخل التفريغ النصي الكامل للشريط..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          العنوان (كما هو مدخل في اصل الشريط في البيانات الوصفية)
        </label>
        <input
          type="text"
          value={formData.original_title || ''}
          onChange={(e) => handleInputChange('original_title', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="العنوان الأصلي"
        />
      </div>
    </div>
  );

  const renderStudySection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            رابط المادة المدروسة التابع للإذاعة
          </label>
          <input
            type="url"
            value={formData.studied_material_link || ''}
            onChange={(e) => handleInputChange('studied_material_link', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="https://example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            الطول الكلي بعد الدراسة
          </label>
          <input
            type="text"
            value={formData.duration_after_study_full || ''}
            onChange={(e) => handleInputChange('duration_after_study_full', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="00:00:00"
            pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            اسم المكلف بدراسة المادة الصوتية
          </label>
          <input
            type="text"
            value={formData.study_assignee_name || ''}
            onChange={(e) => handleInputChange('study_assignee_name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="اسم المكلف"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            امتداد الملف
          </label>
          <select
            value={formData.file_extension || ''}
            onChange={(e) => handleInputChange('file_extension', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر امتداد الملف</option>
            <option value="mp3">mp3</option>
            <option value="mp4">mp4</option>
            <option value="wav">wav</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            عدد العينات (Sample Rate)
          </label>
          <input
            type="text"
            value={formData.sample_rate || ''}
            onChange={(e) => handleInputChange('sample_rate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="44100 Hz"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            معدل البث (Bit Rate)
          </label>
          <input
            type="text"
            value={formData.bit_rate || ''}
            onChange={(e) => handleInputChange('bit_rate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="128 kbps"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            مستوى الدي بي
          </label>
          <input
            type="text"
            value={formData.db_level || ''}
            onChange={(e) => handleInputChange('db_level', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="-12 dB"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            صوت الشيخ عموما
          </label>
          <select
            value={formData.sheikh_voice_quality || ''}
            onChange={(e) => handleInputChange('sheikh_voice_quality', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر جودة الصوت</option>
            <option value="واضح">واضح</option>
            <option value="ضعيف">ضعيف</option>
            <option value="يحتاج الى معالجة">يحتاج الى معالجة</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            صوت السائل او المشارك
          </label>
          <select
            value={formData.questioner_voice_quality || ''}
            onChange={(e) => handleInputChange('questioner_voice_quality', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر جودة الصوت</option>
            <option value="واضح">واضح</option>
            <option value="ضعيف">ضعيف</option>
            <option value="يحتاج الى معالجة">يحتاج الى معالجة</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            نوع التصنيف الذي يغلب على اكثر الشريط
          </label>
          <select
            value={formData.dominant_classification_type || ''}
            onChange={(e) => handleInputChange('dominant_classification_type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر نوع التصنيف</option>
            <option value="فتاوى">فتاوى</option>
            <option value="جلسة مفتوحة">جلسة مفتوحة</option>
            <option value="مجلس خاص">مجلس خاص</option>
            <option value="مناسبة">مناسبة</option>
            <option value="متنوع">متنوع</option>
            <option value="مجلس مفتوح">مجلس مفتوح</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            نوع الفن الذي يغلب على الشريط
          </label>
          <select
            value={formData.dominant_art_type || ''}
            onChange={(e) => handleInputChange('dominant_art_type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر نوع الفن</option>
            <option value="الفقه">الفقه</option>
            <option value="الحديث">الحديث</option>
            <option value="مصطلح الحديث">مصطلح الحديث</option>
            <option value="علوم القران">علوم القران</option>
            <option value="التفسير">التفسير</option>
            <option value="العقيدة والمنهج">العقيدة والمنهج</option>
            <option value="متنوع">متنوع</option>
            <option value="السياسة الشرعية">السياسة الشرعية</option>
            <option value="فقه النوازل">فقه النوازل</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            هل المتكلم الشيخ فقط ام يوجد اخرون؟
          </label>
          <select
            value={formData.is_sheikh_only_speaker ? 'true' : 'false'}
            onChange={(e) => handleInputChange('is_sheikh_only_speaker', e.target.value === 'true')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="true">نعم - الشيخ فقط</option>
            <option value="false">لا - يوجد آخرون</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            كم عدد المتكلمين مع الشيخ الذين تظهر أصواتهم في التسجيل؟
          </label>
          <select
            value={formData.speakers_count || ''}
            onChange={(e) => handleInputChange('speakers_count', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر العدد</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="كثيرون">كثيرون</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            من هو المشارك مع الشيخ في الكلام؟
          </label>
          <select
            value={formData.participant_with_sheikh || ''}
            onChange={(e) => handleInputChange('participant_with_sheikh', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر المشارك</option>
            <option value="شخص مجهول">شخص مجهول</option>
            <option value="أبو ليلة محمد أحمد">أبو ليلة محمد أحمد</option>
            <option value="على الحلبي">على الحلبي</option>
            <option value="حسن مشهور">حسن مشهور</option>
            <option value="محمد شقرة">محمد شقرة</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            في حال تم دراستها وتحريرها وبثها سابقا ما هو ترقيمها في الجاهز
          </label>
          <input
            type="text"
            value={formData.ready_numbering || ''}
            onChange={(e) => handleInputChange('ready_numbering', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="رقم الترقيم في الجاهز"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            تصنيف المادة بعد دراستها
          </label>
          <select
            value={formData.material_classification_after_study || ''}
            onChange={(e) => handleInputChange('material_classification_after_study', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر التصنيف</option>
            <option value="موقوف">موقوف</option>
            <option value="مؤجل">مؤجل</option>
            <option value="صالح للبث">صالح للبث</option>
            <option value="مستبعدة لأسباب فنية">مستبعدة لأسباب فنية</option>
            <option value="مستبعدة لأسباب شرعية">مستبعدة لأسباب شرعية</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            هذه المادة تصلح لان توضع ضمن فئة
          </label>
          <select
            value={formData.material_category_classification || ''}
            onChange={(e) => handleInputChange('material_category_classification', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر الفئة</option>
            <option value="المحاضرات">المحاضرات</option>
            <option value="كلمات">كلمات</option>
            <option value="مجلس مفتوح">مجلس مفتوح</option>
            <option value="موسميات">موسميات</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          ملاحظات بعد الدراسة الصوتية
        </label>
        <textarea
          value={formData.study_notes || ''}
          onChange={(e) => handleInputChange('study_notes', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          placeholder="أدخل الملاحظات..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          توصيات بعد الدراسة الصوتية
        </label>
        <textarea
          value={formData.study_recommendations || ''}
          onChange={(e) => handleInputChange('study_recommendations', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          placeholder="أدخل التوصيات..."
        />
      </div>
    </div>
  );

  const renderEditingSection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            رابط المادة المحررة صوتيا
          </label>
          <input
            type="url"
            value={formData.edited_material_link || ''}
            onChange={(e) => handleInputChange('edited_material_link', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="https://example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            الطول الكلي بعد التحرير الصوتي
          </label>
          <input
            type="text"
            value={formData.duration_after_editing_full || ''}
            onChange={(e) => handleInputChange('duration_after_editing_full', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="00:00:00"
            pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            اسم المكلف بتحرير المادة صوتيا
          </label>
          <input
            type="text"
            value={formData.editing_assignee_name || ''}
            onChange={(e) => handleInputChange('editing_assignee_name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="اسم المحرر"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            نوع الشوشرة
          </label>
          <select
            value={formData.noise_type_detailed || ''}
            onChange={(e) => handleInputChange('noise_type_detailed', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="">اختر نوع الشوشرة</option>
            <option value="عادي جدا">عادي جدا</option>
            <option value="جهاز التخزين">جهاز التخزين</option>
            <option value="بيئة التسجيل">بيئة التسجيل</option>
            <option value="حديث الجمهور">حديث الجمهور</option>
            <option value="لاقط التسجيل">لاقط التسجيل</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            تم إزالة الشوشرة
          </label>
          <select
            value={formData.noise_removal_status || ''}
            onChange={(e) => handleInputChange('noise_removal_status', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="">اختر حالة إزالة الشوشرة</option>
            <option value="نعم وبدون التأثير على صوت الشيخ">نعم وبدون التأثير على صوت الشيخ</option>
            <option value="نعم ولكن تأثر صوت الشيخ قليلا">نعم ولكن تأثر صوت الشيخ قليلا</option>
            <option value="لا">لا</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            تم إضافة ماركات
          </label>
          <select
            value={formData.markers_added ? 'true' : 'false'}
            onChange={(e) => handleInputChange('markers_added', e.target.value === 'true')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="false">لا</option>
            <option value="true">نعم</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            تم وضع علامات (ماركات) تحتاج الى مراجعة وإزالة
          </label>
          <select
            value={formData.review_markers_added ? 'true' : 'false'}
            onChange={(e) => handleInputChange('review_markers_added', e.target.value === 'true')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="false">لا</option>
            <option value="true">نعم</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            المدة تحتاج الى استبدال السائل
          </label>
          <select
            value={formData.needs_questioner_replacement ? 'true' : 'false'}
            onChange={(e) => handleInputChange('needs_questioner_replacement', e.target.value === 'true')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="false">لا</option>
            <option value="true">نعم</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            السائل يمكن استبداله
          </label>
          <select
            value={formData.questioner_replacement_difficulty || ''}
            onChange={(e) => handleInputChange('questioner_replacement_difficulty', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="">اختر مستوى الصعوبة</option>
            <option value="بسهولة">بسهولة</option>
            <option value="صعب">صعب</option>
            <option value="لا يمكن">لا يمكن</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            مجلس الشيخ
          </label>
          <select
            value={formData.sheikh_session_status || ''}
            onChange={(e) => handleInputChange('sheikh_session_status', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="">اختر حالة المجلس</option>
            <option value="كامل">كامل</option>
            <option value="ناقص">ناقص</option>
            <option value="يمكن بثه وهو ناقص">يمكن بثه وهو ناقص</option>
            <option value="متسلسل مع اشرطة أخرى">متسلسل مع اشرطة أخرى</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            عدد الأشرطة التي تتبع بعضها من ناحية الموضوع إذا وجدت
          </label>
          <input
            type="number"
            value={formData.related_tapes_count || 0}
            onChange={(e) => handleInputChange('related_tapes_count', parseInt(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            min="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            صوت الشيخ بعد التحرير
          </label>
          <select
            value={formData.sheikh_voice_after_editing || ''}
            onChange={(e) => handleInputChange('sheikh_voice_after_editing', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="">اختر جودة الصوت</option>
            <option value="واضح">واضح</option>
            <option value="ضعيف">ضعيف</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            اقتراح العنوان المناسب للمجلس
          </label>
          <input
            type="text"
            value={formData.suggested_session_title || ''}
            onChange={(e) => handleInputChange('suggested_session_title', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="العنوان المقترح"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            عدد المقاطع الصوتية المستخرجة - برامج قصيرة - والجاهزة للبث
          </label>
          <input
            type="number"
            value={formData.extracted_clips_count || 0}
            onChange={(e) => handleInputChange('extracted_clips_count', parseInt(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            min="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            تم انشاء رقم ارشيفي كمادة جاري العمل عليها للتحرير تحت رقم
          </label>
          <input
            type="text"
            value={formData.archive_work_number || ''}
            onChange={(e) => handleInputChange('archive_work_number', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="رقم الأرشيف"
          />
        </div>
      </div>
    </div>
  );

  const renderBroadcastSection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            رابط المادة الجاهزة للبث
          </label>
          <input
            type="url"
            value={formData.broadcast_ready_link || ''}
            onChange={(e) => handleInputChange('broadcast_ready_link', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="https://example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            الطول الكلي بعد اعدادها للبث - بالمقدمات
          </label>
          <input
            type="text"
            value={formData.duration_with_intro || ''}
            onChange={(e) => handleInputChange('duration_with_intro', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="00:00:00"
            pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            اسم المكلف باعتمادها كجاهز للبث
          </label>
          <input
            type="text"
            value={formData.broadcast_approval_assignee || ''}
            onChange={(e) => handleInputChange('broadcast_approval_assignee', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="اسم المعتمد"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            تم اعتمادها
          </label>
          <select
            value={formData.is_approved_for_broadcast ? 'true' : 'false'}
            onChange={(e) => handleInputChange('is_approved_for_broadcast', e.target.value === 'true')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="false">لا</option>
            <option value="true">نعم</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            في حال كونها موسمية فإن الموسم الذي تلحق به هو
          </label>
          <input
            type="text"
            value={formData.seasonal_category || ''}
            onChange={(e) => handleInputChange('seasonal_category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="الموسم"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          تم ايقافها لأسباب وهي
        </label>
        <textarea
          value={formData.suspension_reasons || ''}
          onChange={(e) => handleInputChange('suspension_reasons', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="أدخل أسباب الإيقاف إن وجدت..."
        />
      </div>
    </div>
  );

  const renderCurrentSection = () => {
    switch (currentSection.id) {
      case 'general':
        return renderGeneralSection();
      case 'study':
        return renderStudySection();
      case 'editing':
        return renderEditingSection();
      case 'broadcast':
        return renderBroadcastSection();
      default:
        return renderGeneralSection();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl h-[90vh] flex overflow-hidden">
        {/* Sidebar */}
        <div className={`${sidebarCollapsed ? 'w-20' : 'w-80'} bg-gray-50 border-r border-gray-200 flex flex-col transition-all duration-300`}>
          {/* Sidebar Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              {!sidebarCollapsed && (
                <h2 className="text-lg font-semibold text-gray-800">أقسام النموذج</h2>
              )}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                title={sidebarCollapsed ? 'توسيع الشريط الجانبي' : 'طي الشريط الجانبي'}
              >
                <ChevronRight className={`w-5 h-5 transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          {/* Sidebar Content */}
          <div className="flex-1 overflow-y-auto p-2">
            <div className="space-y-2">
              {FORM_SECTIONS.map((section, index) => {
                const Icon = section.icon;
                const isActive = index === currentSectionIndex;
                
                return (
                  <button
                    key={section.id}
                    onClick={() => goToSection(index)}
                    className={`w-full p-3 rounded-lg text-right transition-all duration-200 group relative ${
                      isActive
                        ? `${section.color} text-white shadow-lg`
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    title={sidebarCollapsed ? section.title : ''}
                  >
                    <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
                      <Icon className={`w-5 h-5 ${sidebarCollapsed ? '' : 'flex-shrink-0'}`} />
                      {!sidebarCollapsed && (
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">{section.title}</div>
                          <div className="text-xs opacity-75 truncate">{section.description}</div>
                        </div>
                      )}
                    </div>
                    
                    {/* Completion indicator when collapsed */}
                    {sidebarCollapsed && isActive && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Progress indicator when not collapsed */}
          {!sidebarCollapsed && (
            <div className="p-4 border-t border-gray-200">
              <div className="text-sm text-gray-600 mb-2">
                التقدم: {currentSectionIndex + 1} من {FORM_SECTIONS.length}
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentSectionIndex + 1) / FORM_SECTIONS.length) * 100}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${currentSection.color}`}>
                  <currentSection.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    {currentSection.title}
                  </h3>
                  <p className="text-sm text-gray-600">{currentSection.description}</p>
                </div>
              </div>
              <button
                onClick={onCancel}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <p className="text-red-700">{error}</p>
                </div>
              )}
              
              <form onSubmit={handleSubmit}>
                {renderCurrentSection()}
              </form>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 border-t border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={prevSection}
                  disabled={currentSectionIndex === 0}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  السابق
                </button>
                
                {currentSectionIndex < FORM_SECTIONS.length - 1 ? (
                  <button
                    type="button"
                    onClick={nextSection}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                  >
                    التالي
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        جاري الحفظ...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        حفظ الشريط
                      </>
                    )}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};