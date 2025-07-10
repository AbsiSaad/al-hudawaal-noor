import React, { useState } from 'react';
import { Plus, Save, X, Clock, Tag, FileText, Link, MapPin, Star, Users, Zap, CheckCircle, AlertCircle, Radio, BookOpen, Headphones, Mic, Calendar, Globe, Database, Volume2, Settings, Award, Target } from 'lucide-react';
import { Tape, Category, AudioQuality, NoiseType, BroadcastEvaluation, SeriesOrigin, AudioMaterialSource, FileExtension, VoiceQuality, DominantClassificationType, DominantArtType, SpeakersCount, ParticipantWithSheikh, MaterialClassificationAfterStudy, MaterialCategoryClassification, NoiseTypeDetailed, NoiseRemovalStatus, QuestionerReplacementDifficulty, SheikhSessionStatus } from '../types/Tape';
import { questionTypeOptions, subjectOptions, materialClassificationOptions, assigneeOptions } from '../data/mockData';

interface TapeFormProps {
  onSubmit: (tape: Omit<Tape, 'id' | 'created_at' | 'updated_at'>) => void;
  onCancel: () => void;
}

type FormSection = 'general' | 'study' | 'editing' | 'broadcast';

export const TapeForm: React.FC<TapeFormProps> = ({ onSubmit, onCancel }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<FormSection>('general');
  const [formData, setFormData] = useState({
    // Basic fields
    tape_number: '',
    duration: '',
    category: '' as Category | '',
    sequence_relation: '',
    audio_quality: '' as AudioQuality | '',
    question_types: [] as string[],
    transcription_text: '',
    subject_classification: [] as string[],
    download_link: '',
    source_location: '',
    source_link: '',
    raw_link: '',
    ready_link: '',
    material_classification: [] as string[],
    noise_type: '' as NoiseType | '',
    duration_after_study: '',
    duration_after_editing: '',
    study_assignee: '',
    editing_assignee: '',
    broadcast_evaluation: '' as BroadcastEvaluation | '',
    has_content_markers: false,
    has_markers: false,
    main_topic: '',
    material_rating: 0,
    
    // البيانات العامة (General Data)
    raw_tape_number: '',
    internet_source_link: '',
    total_duration: '',
    data_filled_by: '',
    series_origin: '' as SeriesOrigin | '',
    general_tape_quality: 0,
    has_audio_numbering: false,
    audio_material_source: '' as AudioMaterialSource | '',
    recording_date: '',
    recording_location: '',
    internet_publish_date: '',
    tape_index: '',
    full_transcription: '',
    original_title: '',
    
    // دراسة المادة الصوتية (Audio Material Study)
    studied_material_link: '',
    duration_after_study_full: '',
    study_assignee_name: '',
    file_extension: '' as FileExtension | '',
    sample_rate: '',
    bit_rate: '',
    db_level: '',
    sheikh_voice_quality: '' as VoiceQuality | '',
    questioner_voice_quality: '' as VoiceQuality | '',
    dominant_classification_type: '' as DominantClassificationType | '',
    dominant_art_type: '' as DominantArtType | '',
    is_sheikh_only_speaker: true,
    speakers_count: '' as SpeakersCount | '',
    participant_with_sheikh: '' as ParticipantWithSheikh | '',
    ready_numbering: '',
    material_classification_after_study: '' as MaterialClassificationAfterStudy | '',
    material_category_classification: '' as MaterialCategoryClassification | '',
    study_notes: '',
    study_recommendations: '',
    
    // التحرير الصوتي (Audio Editing)
    edited_material_link: '',
    duration_after_editing_full: '',
    editing_assignee_name: '',
    noise_type_detailed: '' as NoiseTypeDetailed | '',
    noise_removal_status: '' as NoiseRemovalStatus | '',
    markers_added: false,
    review_markers_added: false,
    needs_questioner_replacement: false,
    questioner_replacement_difficulty: '' as QuestionerReplacementDifficulty | '',
    sheikh_session_status: '' as SheikhSessionStatus | '',
    related_tapes_count: 0,
    sheikh_voice_after_editing: '' as VoiceQuality | '',
    suggested_session_title: '',
    extracted_clips_count: 0,
    archive_work_number: '',
    
    // البث المسموع (Audio Broadcasting)
    broadcast_ready_link: '',
    duration_with_intro: '',
    broadcast_approval_assignee: '',
    is_approved_for_broadcast: false,
    suspension_reasons: '',
    seasonal_category: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    if (formData.tape_number && formData.duration && formData.category && formData.audio_quality) {
      try {
        await onSubmit(formData as Omit<Tape, 'id' | 'created_at' | 'updated_at'>);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'حدث خطأ في حفظ البيانات');
      }
    } else {
      setError('يرجى ملء جميع الحقول المطلوبة في البيانات العامة');
    }
    setIsSubmitting(false);
  };

  const handleTagToggle = (tag: string, field: 'question_types' | 'subject_classification' | 'material_classification') => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(tag)
        ? prev[field].filter(t => t !== tag)
        : [...prev[field], tag]
    }));
  };

  const sections = [
    {
      id: 'general' as FormSection,
      title: 'البيانات العامة',
      icon: Database,
      color: 'text-blue-600 bg-blue-100',
      description: 'المعلومات الأساسية والعامة للشريط'
    },
    {
      id: 'study' as FormSection,
      title: 'دراسة المادة الصوتية',
      icon: Volume2,
      color: 'text-green-600 bg-green-100',
      description: 'تحليل وتصنيف محتوى المادة الصوتية'
    },
    {
      id: 'editing' as FormSection,
      title: 'التحرير الصوتي',
      icon: Settings,
      color: 'text-purple-600 bg-purple-100',
      description: 'معالجة وتحرير الملف الصوتي'
    },
    {
      id: 'broadcast' as FormSection,
      title: 'البث المسموع',
      icon: Radio,
      color: 'text-orange-600 bg-orange-100',
      description: 'إعداد المادة للبث والنشر'
    }
  ];

  const getCompletionStatus = (sectionId: FormSection) => {
    switch (sectionId) {
      case 'general':
        return formData.tape_number && formData.duration && formData.category && formData.audio_quality;
      case 'study':
        return formData.study_assignee_name || formData.dominant_classification_type || formData.dominant_art_type;
      case 'editing':
        return formData.editing_assignee_name || formData.noise_type_detailed || formData.sheikh_session_status;
      case 'broadcast':
        return formData.broadcast_approval_assignee || formData.is_approved_for_broadcast;
      default:
        return false;
    }
  };

  const renderGeneralSection = () => (
    <div className="space-y-6">
      {/* Basic Required Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Tag className="w-4 h-4" />
            رقم الشريط *
          </label>
          <input
            type="text"
            value={formData.tape_number}
            onChange={(e) => setFormData(prev => ({ ...prev, tape_number: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="مثال: 234"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            الطول الزمني *
          </label>
          <input
            type="text"
            value={formData.duration}
            onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="مثال: 01:18:22"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            التصنيف *
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as Category }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="">اختر التصنيف</option>
            {Object.values(Category).map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Star className="w-4 h-4" />
            جودة الصوت *
          </label>
          <select
            value={formData.audio_quality}
            onChange={(e) => setFormData(prev => ({ ...prev, audio_quality: e.target.value as AudioQuality }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="">اختر الجودة</option>
            {Object.values(AudioQuality).map(quality => (
              <option key={quality} value={quality}>{quality}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Additional General Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            رقم الشريط الخام
          </label>
          <input
            type="text"
            value={formData.raw_tape_number}
            onChange={(e) => setFormData(prev => ({ ...prev, raw_tape_number: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="رقم الشريط في الأرشيف الخام"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Globe className="w-4 h-4" />
            رابط مصدر الأشرطة في شبكة الانترنت
          </label>
          <input
            type="url"
            value={formData.internet_source_link}
            onChange={(e) => setFormData(prev => ({ ...prev, internet_source_link: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://example.com/tape-source"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            الطول الكلي
          </label>
          <input
            type="text"
            value={formData.total_duration}
            onChange={(e) => setFormData(prev => ({ ...prev, total_duration: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="hh:mm:ss"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Users className="w-4 h-4" />
            تم تعبئة البيانات العامة من قبل
          </label>
          <input
            type="text"
            value={formData.data_filled_by}
            onChange={(e) => setFormData(prev => ({ ...prev, data_filled_by: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="الاسم الثلاثي"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            أصل السلسلة
          </label>
          <select
            value={formData.series_origin}
            onChange={(e) => setFormData(prev => ({ ...prev, series_origin: e.target.value as SeriesOrigin }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">اختر أصل السلسلة</option>
            {Object.values(SeriesOrigin).map(origin => (
              <option key={origin} value={origin}>{origin}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Award className="w-4 h-4" />
            جودة الشريط عموما (1-5)
          </label>
          <select
            value={formData.general_tape_quality}
            onChange={(e) => setFormData(prev => ({ ...prev, general_tape_quality: parseInt(e.target.value) }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={0}>اختر التقييم</option>
            {[1, 2, 3, 4, 5].map(rating => (
              <option key={rating} value={rating}>{rating}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            مصدر المادة الصوتية
          </label>
          <select
            value={formData.audio_material_source}
            onChange={(e) => setFormData(prev => ({ ...prev, audio_material_source: e.target.value as AudioMaterialSource }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">اختر المصدر</option>
            {Object.values(AudioMaterialSource).map(source => (
              <option key={source} value={source}>{source}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            تاريخ تسجيل المجلس في حياة الشيخ
          </label>
          <input
            type="date"
            value={formData.recording_date}
            onChange={(e) => setFormData(prev => ({ ...prev, recording_date: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            مكان تسجيل المجلس
          </label>
          <input
            type="text"
            value={formData.recording_location}
            onChange={(e) => setFormData(prev => ({ ...prev, recording_location: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="مكان التسجيل"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            تاريخ نشر الشريط عبر الانترنت للناس
          </label>
          <input
            type="date"
            value={formData.internet_publish_date}
            onChange={(e) => setFormData(prev => ({ ...prev, internet_publish_date: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Boolean Fields */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          يوجد ترقيم صوتي
        </label>
        <div className="flex items-center gap-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="has_audio_numbering"
              checked={formData.has_audio_numbering === true}
              onChange={() => setFormData(prev => ({ ...prev, has_audio_numbering: true }))}
              className="mr-2"
            />
            نعم
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="has_audio_numbering"
              checked={formData.has_audio_numbering === false}
              onChange={() => setFormData(prev => ({ ...prev, has_audio_numbering: false }))}
              className="mr-2"
            />
            لا
          </label>
        </div>
      </div>

      {/* Text Areas */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          فهرس الشريط او التقسيمات العامة
        </label>
        <textarea
          value={formData.tape_index}
          onChange={(e) => setFormData(prev => ({ ...prev, tape_index: e.target.value }))}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="أدخل فهرس الشريط والتقسيمات العامة..."
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          التفريغ النصي لكامل الشريط
        </label>
        <textarea
          value={formData.full_transcription}
          onChange={(e) => setFormData(prev => ({ ...prev, full_transcription: e.target.value }))}
          rows={6}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="أدخل النص الكامل للتفريغ..."
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
          <Target className="w-4 h-4" />
          العنوان (كما هو مدخل في اصل الشريط)
        </label>
        <input
          type="text"
          value={formData.original_title}
          onChange={(e) => setFormData(prev => ({ ...prev, original_title: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="العنوان الأصلي للشريط"
        />
      </div>
    </div>
  );

  const renderStudySection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Link className="w-4 h-4" />
            رابط المادة المدروسة التابع للإذاعة
          </label>
          <input
            type="url"
            value={formData.studied_material_link}
            onChange={(e) => setFormData(prev => ({ ...prev, studied_material_link: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="https://radio.example.com/studied-material"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            الطول الكلي بعد الدراسة
          </label>
          <input
            type="text"
            value={formData.duration_after_study_full}
            onChange={(e) => setFormData(prev => ({ ...prev, duration_after_study_full: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="hh:mm:ss"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Users className="w-4 h-4" />
            اسم المكلف بدراسة المادة الصوتية
          </label>
          <input
            type="text"
            value={formData.study_assignee_name}
            onChange={(e) => setFormData(prev => ({ ...prev, study_assignee_name: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="اسم المكلف بالدراسة"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            امتداد الملف
          </label>
          <select
            value={formData.file_extension}
            onChange={(e) => setFormData(prev => ({ ...prev, file_extension: e.target.value as FileExtension }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر امتداد الملف</option>
            {Object.values(FileExtension).map(ext => (
              <option key={ext} value={ext}>{ext}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            عدد العينات (Sample Rate)
          </label>
          <input
            type="text"
            value={formData.sample_rate}
            onChange={(e) => setFormData(prev => ({ ...prev, sample_rate: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="مثال: 44100 Hz"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            معدل البث (Bit Rate)
          </label>
          <input
            type="text"
            value={formData.bit_rate}
            onChange={(e) => setFormData(prev => ({ ...prev, bit_rate: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="مثال: 320 kbps"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            مستوى الدي بي
          </label>
          <input
            type="text"
            value={formData.db_level}
            onChange={(e) => setFormData(prev => ({ ...prev, db_level: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="مثال: -12 dB"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            صوت الشيخ عموما
          </label>
          <select
            value={formData.sheikh_voice_quality}
            onChange={(e) => setFormData(prev => ({ ...prev, sheikh_voice_quality: e.target.value as VoiceQuality }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر جودة الصوت</option>
            {Object.values(VoiceQuality).map(quality => (
              <option key={quality} value={quality}>{quality}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            صوت السائل او المشارك
          </label>
          <select
            value={formData.questioner_voice_quality}
            onChange={(e) => setFormData(prev => ({ ...prev, questioner_voice_quality: e.target.value as VoiceQuality }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر جودة الصوت</option>
            {Object.values(VoiceQuality).map(quality => (
              <option key={quality} value={quality}>{quality}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            نوع التصنيف الذي يغلب على اكثر الشريط
          </label>
          <select
            value={formData.dominant_classification_type}
            onChange={(e) => setFormData(prev => ({ ...prev, dominant_classification_type: e.target.value as DominantClassificationType }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر نوع التصنيف</option>
            {Object.values(DominantClassificationType).map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            نوع الفن الذي يغلب على الشريط
          </label>
          <select
            value={formData.dominant_art_type}
            onChange={(e) => setFormData(prev => ({ ...prev, dominant_art_type: e.target.value as DominantArtType }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر نوع الفن</option>
            {Object.values(DominantArtType).map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            كم عدد المتكلمين مع الشيخ
          </label>
          <select
            value={formData.speakers_count}
            onChange={(e) => setFormData(prev => ({ ...prev, speakers_count: e.target.value as SpeakersCount }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر العدد</option>
            {Object.values(SpeakersCount).map(count => (
              <option key={count} value={count}>{count}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            من هو المشارك مع الشيخ في الكلام
          </label>
          <select
            value={formData.participant_with_sheikh}
            onChange={(e) => setFormData(prev => ({ ...prev, participant_with_sheikh: e.target.value as ParticipantWithSheikh }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر المشارك</option>
            {Object.values(ParticipantWithSheikh).map(participant => (
              <option key={participant} value={participant}>{participant}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            تصنيف المادة بعد دراستها
          </label>
          <select
            value={formData.material_classification_after_study}
            onChange={(e) => setFormData(prev => ({ ...prev, material_classification_after_study: e.target.value as MaterialClassificationAfterStudy }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر التصنيف</option>
            {Object.values(MaterialClassificationAfterStudy).map(classification => (
              <option key={classification} value={classification}>{classification}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            هذه المادة تصلح لان توضع ضمن فئة
          </label>
          <select
            value={formData.material_category_classification}
            onChange={(e) => setFormData(prev => ({ ...prev, material_category_classification: e.target.value as MaterialCategoryClassification }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر الفئة</option>
            {Object.values(MaterialCategoryClassification).map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Boolean Fields */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          هل المتكلم الشيخ فقط ام يوجد اخرون؟
        </label>
        <div className="flex items-center gap-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="is_sheikh_only_speaker"
              checked={formData.is_sheikh_only_speaker === true}
              onChange={() => setFormData(prev => ({ ...prev, is_sheikh_only_speaker: true }))}
              className="mr-2"
            />
            الشيخ فقط
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="is_sheikh_only_speaker"
              checked={formData.is_sheikh_only_speaker === false}
              onChange={() => setFormData(prev => ({ ...prev, is_sheikh_only_speaker: false }))}
              className="mr-2"
            />
            يوجد آخرون
          </label>
        </div>
      </div>

      {/* Text Areas */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          ملاحظات بعد الدراسة الصوتية
        </label>
        <textarea
          value={formData.study_notes}
          onChange={(e) => setFormData(prev => ({ ...prev, study_notes: e.target.value }))}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
          placeholder="أدخل الملاحظات..."
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          توصيات بعد الدراسة الصوتية
        </label>
        <textarea
          value={formData.study_recommendations}
          onChange={(e) => setFormData(prev => ({ ...prev, study_recommendations: e.target.value }))}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
          placeholder="أدخل التوصيات..."
        />
      </div>
    </div>
  );

  const renderEditingSection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Link className="w-4 h-4" />
            رابط المادة المحررة صوتيا
          </label>
          <input
            type="url"
            value={formData.edited_material_link}
            onChange={(e) => setFormData(prev => ({ ...prev, edited_material_link: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="https://example.com/edited-material"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            الطول الكلي بعد التحرير الصوتي
          </label>
          <input
            type="text"
            value={formData.duration_after_editing_full}
            onChange={(e) => setFormData(prev => ({ ...prev, duration_after_editing_full: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="hh:mm:ss"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Users className="w-4 h-4" />
            اسم المكلف بتحرير المادة صوتيا
          </label>
          <input
            type="text"
            value={formData.editing_assignee_name}
            onChange={(e) => setFormData(prev => ({ ...prev, editing_assignee_name: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="اسم المكلف بالتحرير"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            نوع الشوشرة
          </label>
          <select
            value={formData.noise_type_detailed}
            onChange={(e) => setFormData(prev => ({ ...prev, noise_type_detailed: e.target.value as NoiseTypeDetailed }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">اختر نوع الشوشرة</option>
            {Object.values(NoiseTypeDetailed).map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            تم إزالة الشوشرة
          </label>
          <select
            value={formData.noise_removal_status}
            onChange={(e) => setFormData(prev => ({ ...prev, noise_removal_status: e.target.value as NoiseRemovalStatus }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">اختر حالة الإزالة</option>
            {Object.values(NoiseRemovalStatus).map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            السائل يمكن استبداله
          </label>
          <select
            value={formData.questioner_replacement_difficulty}
            onChange={(e) => setFormData(prev => ({ ...prev, questioner_replacement_difficulty: e.target.value as QuestionerReplacementDifficulty }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">اختر مستوى الصعوبة</option>
            {Object.values(QuestionerReplacementDifficulty).map(difficulty => (
              <option key={difficulty} value={difficulty}>{difficulty}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            مجلس الشيخ
          </label>
          <select
            value={formData.sheikh_session_status}
            onChange={(e) => setFormData(prev => ({ ...prev, sheikh_session_status: e.target.value as SheikhSessionStatus }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">اختر حالة المجلس</option>
            {Object.values(SheikhSessionStatus).map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            عدد الأشرطة التي تتبع بعضها
          </label>
          <input
            type="number"
            value={formData.related_tapes_count}
            onChange={(e) => setFormData(prev => ({ ...prev, related_tapes_count: parseInt(e.target.value) || 0 }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            min="0"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            صوت الشيخ بعد التحرير
          </label>
          <select
            value={formData.sheikh_voice_after_editing}
            onChange={(e) => setFormData(prev => ({ ...prev, sheikh_voice_after_editing: e.target.value as VoiceQuality }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">اختر جودة الصوت</option>
            {Object.values(VoiceQuality).map(quality => (
              <option key={quality} value={quality}>{quality}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            عدد المقاطع الصوتية المستخرجة
          </label>
          <input
            type="number"
            value={formData.extracted_clips_count}
            onChange={(e) => setFormData(prev => ({ ...prev, extracted_clips_count: parseInt(e.target.value) || 0 }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            min="0"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            رقم ارشيفي كمادة جاري العمل عليها
          </label>
          <input
            type="text"
            value={formData.archive_work_number}
            onChange={(e) => setFormData(prev => ({ ...prev, archive_work_number: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="رقم الأرشيف"
          />
        </div>
      </div>

      {/* Boolean Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            تم إضافة ماركات
          </label>
          <div className="flex items-center gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="markers_added"
                checked={formData.markers_added === true}
                onChange={() => setFormData(prev => ({ ...prev, markers_added: true }))}
                className="mr-2"
              />
              نعم
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="markers_added"
                checked={formData.markers_added === false}
                onChange={() => setFormData(prev => ({ ...prev, markers_added: false }))}
                className="mr-2"
              />
              لا
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            تم وضع علامات تحتاج الى مراجعة وإزالة
          </label>
          <div className="flex items-center gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="review_markers_added"
                checked={formData.review_markers_added === true}
                onChange={() => setFormData(prev => ({ ...prev, review_markers_added: true }))}
                className="mr-2"
              />
              نعم
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="review_markers_added"
                checked={formData.review_markers_added === false}
                onChange={() => setFormData(prev => ({ ...prev, review_markers_added: false }))}
                className="mr-2"
              />
              لا
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            المدة تحتاج الى استبدال السائل
          </label>
          <div className="flex items-center gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="needs_questioner_replacement"
                checked={formData.needs_questioner_replacement === true}
                onChange={() => setFormData(prev => ({ ...prev, needs_questioner_replacement: true }))}
                className="mr-2"
              />
              نعم
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="needs_questioner_replacement"
                checked={formData.needs_questioner_replacement === false}
                onChange={() => setFormData(prev => ({ ...prev, needs_questioner_replacement: false }))}
                className="mr-2"
              />
              لا
            </label>
          </div>
        </div>
      </div>

      {/* Text Fields */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          اقتراح العنوان المناسب للمجلس
        </label>
        <input
          type="text"
          value={formData.suggested_session_title}
          onChange={(e) => setFormData(prev => ({ ...prev, suggested_session_title: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="العنوان المقترح للمجلس"
        />
      </div>
    </div>
  );

  const renderBroadcastSection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Link className="w-4 h-4" />
            رابط المادة الجاهزة للبث
          </label>
          <input
            type="url"
            value={formData.broadcast_ready_link}
            onChange={(e) => setFormData(prev => ({ ...prev, broadcast_ready_link: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="https://example.com/broadcast-ready"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            الطول الكلي بعد اعدادها للبث - بالمقدمات
          </label>
          <input
            type="text"
            value={formData.duration_with_intro}
            onChange={(e) => setFormData(prev => ({ ...prev, duration_with_intro: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="hh:mm:ss"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Users className="w-4 h-4" />
            اسم المكلف باعتمادها كجاهز للبث
          </label>
          <input
            type="text"
            value={formData.broadcast_approval_assignee}
            onChange={(e) => setFormData(prev => ({ ...prev, broadcast_approval_assignee: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="اسم المكلف بالاعتماد"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            في حال كونها موسمية فإن الموسم الذي تلحق به
          </label>
          <input
            type="text"
            value={formData.seasonal_category}
            onChange={(e) => setFormData(prev => ({ ...prev, seasonal_category: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="الموسم المناسب"
          />
        </div>
      </div>

      {/* Boolean Field */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          تم اعتمادها
        </label>
        <div className="flex items-center gap-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="is_approved_for_broadcast"
              checked={formData.is_approved_for_broadcast === true}
              onChange={() => setFormData(prev => ({ ...prev, is_approved_for_broadcast: true }))}
              className="mr-2"
            />
            نعم
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="is_approved_for_broadcast"
              checked={formData.is_approved_for_broadcast === false}
              onChange={() => setFormData(prev => ({ ...prev, is_approved_for_broadcast: false }))}
              className="mr-2"
            />
            لا
          </label>
        </div>
      </div>

      {/* Text Area */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          تم ايقافها لأسباب وهي
        </label>
        <textarea
          value={formData.suspension_reasons}
          onChange={(e) => setFormData(prev => ({ ...prev, suspension_reasons: e.target.value }))}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
          placeholder="أدخل أسباب الإيقاف إن وجدت..."
        />
      </div>

      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <Radio className="w-5 h-5 text-orange-600" />
          <h4 className="font-medium text-orange-800">ملاحظات البث الإذاعي</h4>
        </div>
        <p className="text-sm text-orange-700">
          يرجى تقييم إمكانية بث هذا الشريط إذاعياً بناءً على جودة الصوت ووضوح المحتوى ومناسبته للجمهور العام.
        </p>
      </div>
    </div>
  );

  const renderCurrentSection = () => {
    switch (activeSection) {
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-[90vh] overflow-hidden flex">
        <div className={`${sidebarCollapsed ? 'w-20' : 'w-80'} bg-gradient-to-b from-slate-50 to-blue-50 border-r border-slate-200 flex flex-col flex-shrink-0 animate-slide-in-right transition-all duration-300`}>
        <div className="w-80 bg-gray-50 border-r border-gray-200 flex flex-col flex-shrink-0">
          <div className="p-6 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center justify-between">
              {!sidebarCollapsed && (
                <div>
                  <h2 className="text-xl font-bold gradient-text flex items-center gap-2">
                    <Plus className="w-5 h-5 text-emerald-600 animate-pulse-soft" />
                    إضافة شريط جديد
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 animate-fade-in">املأ البيانات في الأقسام التالية</p>
                </div>
              )}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2 hover:bg-slate-200 rounded-lg transition-all duration-300 hover-scale"
                title={sidebarCollapsed ? 'توسيع الشريط الجانبي' : 'طي الشريط الجانبي'}
              >
                <div className={`transform transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                  </svg>
                </div>
              </button>
            </div>
            {sidebarCollapsed && (
              <div className="text-center mt-2">
                <Plus className="w-6 h-6 text-emerald-600 animate-pulse-soft mx-auto" />
              </div>
            )}
          </div>

          <div className="flex-1 p-4 space-y-2 overflow-y-auto">
            {sections.map((section) => {
              const isActive = activeSection === section.id;
              const isCompleted = getCompletionStatus(section.id);
              const Icon = section.icon;

              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full ${sidebarCollapsed ? 'p-3' : 'text-right p-4'} rounded-xl transition-all duration-300 hover-lift group ${
                    isActive
                      ? 'bg-white shadow-md border-2 border-blue-200'
                      : 'hover:bg-white hover:shadow-sm'
                  }`}
                  title={sidebarCollapsed ? section.title : ''}
                >
                  <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
                    <div className={`p-2 rounded-lg ${section.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    {!sidebarCollapsed && (
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-slate-900 animate-slide-in-right">{section.title}</h3>
                          {isCompleted && (
                            <CheckCircle className="w-4 h-4 text-emerald-600 animate-bounce-in" />
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 animate-fade-in">{section.description}</p>
                      </div>
                    )}
                    {sidebarCollapsed && isCompleted && (
                      <div className="absolute -top-1 -right-1">
                        <CheckCircle className="w-4 h-4 text-emerald-600 animate-bounce-in bg-white rounded-full" />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {!sidebarCollapsed && (
            <div className="p-4 border-b border-slate-200 flex-shrink-0 animate-fade-in">
              <div className="flex items-center justify-between text-sm text-slate-600 mb-2">
                <span>التقدم الإجمالي</span>
                <span>{sections.filter(s => getCompletionStatus(s.id)).length}/{sections.length}</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-gradient h-2 rounded-full transition-all duration-500 progress-bar"
                  style={{
                    width: `${(sections.filter(s => getCompletionStatus(s.id)).length / sections.length) * 100}%`
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="p-6 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {(() => {
                  const currentSection = sections.find(s => s.id === activeSection);
                  const Icon = currentSection?.icon || BookOpen;
                  return (
                    <>
                      <div className={`p-2 rounded-lg ${currentSection?.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
          {!sidebarCollapsed && (
            <div className="p-4 border-t border-slate-200 bg-gradient-to-r from-emerald-50 to-blue-50 flex-shrink-0 animate-fade-in">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-2 bg-white/60 rounded-lg hover-scale transition-all duration-300">
                  <div className="text-lg font-bold text-emerald-600 animate-scale-in">
                    {sections.filter(s => getCompletionStatus(s.id)).length}
                  </div>
                  <div className="text-xs text-slate-600">مكتمل</div>
                  );
                <div className="p-2 bg-white/60 rounded-lg hover-scale transition-all duration-300">
                  <div className="text-lg font-bold text-blue-600 animate-scale-in">
                    {sections.length - sections.filter(s => getCompletionStatus(s.id)).length}
                  </div>
                  <div className="text-xs text-slate-600">متبقي</div>
              >
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 p-6 overflow-y-auto">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {renderCurrentSection()}
            </div>

            <div className="p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
              <div className="flex justify-between">
                <div className="flex gap-2">
                  {sections.map((section, index) => {
                    const prevSection = index > 0 ? sections[index - 1] : null;
                    const nextSection = index < sections.length - 1 ? sections[index + 1] : null;

                    if (section.id === activeSection) {
                      return (
                        <div key={section.id} className="flex gap-2">
                          {prevSection && (
                            <button
                              type="button"
                              onClick={() => setActiveSection(prevSection.id)}
                              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                              السابق
                            </button>
                          )}
                          {nextSection && (
                            <button
                              type="button"
                              onClick={() => setActiveSection(nextSection.id)}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                              التالي
                            </button>
                          )}
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {isSubmitting ? 'جاري الحفظ...' : 'حفظ الشريط'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};