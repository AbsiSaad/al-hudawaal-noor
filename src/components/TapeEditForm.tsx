import React, { useState } from 'react';
import { Save, X, Clock, Tag, FileText, Link, MapPin, Star, Edit, Users, Zap, CheckCircle, AlertCircle, Radio, BookOpen, Headphones, Mic } from 'lucide-react';
import { Tape, Category, AudioQuality, NoiseType, BroadcastEvaluation } from '../types/Tape';
import { questionTypeOptions, subjectOptions, materialClassificationOptions, assigneeOptions } from '../data/mockData';

interface TapeEditFormProps {
  tape: Tape;
  onSubmit: (id: string, updates: Partial<Tape>) => Promise<void>;
  onCancel: () => void;
}

type FormSection = 'general' | 'study' | 'editing' | 'broadcast';

export const TapeEditForm: React.FC<TapeEditFormProps> = ({ tape, onSubmit, onCancel }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<FormSection>('general');
  const [formData, setFormData] = useState({
    tape_number: tape.tape_number,
    duration: tape.duration,
    category: tape.category,
    sequence_relation: tape.sequence_relation,
    audio_quality: tape.audio_quality,
    question_types: tape.question_types,
    transcription_text: tape.transcription_text,
    subject_classification: tape.subject_classification,
    download_link: tape.download_link,
    source_location: tape.source_location,
    source_link: tape.source_link,
    raw_link: tape.raw_link,
    ready_link: tape.ready_link,
    material_classification: tape.material_classification,
    noise_type: tape.noise_type,
    duration_after_study: tape.duration_after_study,
    duration_after_editing: tape.duration_after_editing,
    study_assignee: tape.study_assignee,
    editing_assignee: tape.editing_assignee,
    broadcast_evaluation: tape.broadcast_evaluation,
    has_content_markers: tape.has_content_markers,
    has_markers: tape.has_markers,
    main_topic: tape.main_topic,
    material_rating: tape.material_rating
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    if (formData.tape_number && formData.duration && formData.category && formData.audio_quality) {
      try {
        await onSubmit(tape.id, formData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'حدث خطأ في تحديث البيانات');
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
      icon: BookOpen,
      color: 'text-blue-600 bg-blue-100',
      description: 'المعلومات الأساسية للشريط'
    },
    {
      id: 'study' as FormSection,
      title: 'دراسة المادة',
      icon: FileText,
      color: 'text-green-600 bg-green-100',
      description: 'تحليل وتصنيف محتوى الشريط'
    },
    {
      id: 'editing' as FormSection,
      title: 'التحرير الصوتي',
      icon: Headphones,
      color: 'text-purple-600 bg-purple-100',
      description: 'معالجة وتحرير الملف الصوتي'
    },
    {
      id: 'broadcast' as FormSection,
      title: 'البث الإذاعي',
      icon: Radio,
      color: 'text-orange-600 bg-orange-100',
      description: 'تقييم إمكانية البث والنشر'
    }
  ];

  const getCompletionStatus = (sectionId: FormSection) => {
    switch (sectionId) {
      case 'general':
        return formData.tape_number && formData.duration && formData.category && formData.audio_quality;
      case 'study':
        return formData.main_topic || formData.material_classification.length > 0 || formData.question_types.length > 0;
      case 'editing':
        return formData.duration_after_editing || formData.editing_assignee || formData.noise_type;
      case 'broadcast':
        return formData.broadcast_evaluation || formData.material_rating > 0;
      default:
        return false;
    }
  };

  const renderGeneralSection = () => (
    <div className="space-y-6">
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

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          العلاقة التسلسلية
        </label>
        <input
          type="text"
          value={formData.sequence_relation}
          onChange={(e) => setFormData(prev => ({ ...prev, sequence_relation: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="مثال: يتبع شريط 233"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Link className="w-4 h-4" />
            رابط المصدر - دعوتنا أولاً
          </label>
          <input
            type="url"
            value={formData.source_link}
            onChange={(e) => setFormData(prev => ({ ...prev, source_link: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://dawatona.com/..."
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Link className="w-4 h-4" />
            رابط الخام - قوقل درايف
          </label>
          <input
            type="url"
            value={formData.raw_link}
            onChange={(e) => setFormData(prev => ({ ...prev, raw_link: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://drive.google.com/..."
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Link className="w-4 h-4" />
            رابط الجاهز - قوقل درايف
          </label>
          <input
            type="url"
            value={formData.ready_link}
            onChange={(e) => setFormData(prev => ({ ...prev, ready_link: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://drive.google.com/..."
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Link className="w-4 h-4" />
            رابط التحميل
          </label>
          <input
            type="url"
            value={formData.download_link}
            onChange={(e) => setFormData(prev => ({ ...prev, download_link: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://archive.org/details/alalbani-234"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            مكان التحميل
          </label>
          <input
            type="text"
            value={formData.source_location}
            onChange={(e) => setFormData(prev => ({ ...prev, source_location: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="مثال: أرشيف الشيخ الألباني"
          />
        </div>
      </div>
    </div>
  );

  const renderStudySection = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          أغلب الصوتية تتحدث عن
        </label>
        <input
          type="text"
          value={formData.main_topic}
          onChange={(e) => setFormData(prev => ({ ...prev, main_topic: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          placeholder="مثال: أحكام الصيام والتراويح"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
          <Tag className="w-4 h-4" />
          التقسيم الموضوعي للمادة
        </label>
        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 border border-gray-200 rounded-lg">
          {materialClassificationOptions.map(classification => (
            <button
              key={classification}
              type="button"
              onClick={() => handleTagToggle(classification, 'material_classification')}
              className={`px-3 py-1 rounded-full text-sm transition-all flex-shrink-0 ${
                formData.material_classification.includes(classification)
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {classification}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
          <Tag className="w-4 h-4" />
          نوع الأسئلة
        </label>
        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 border border-gray-200 rounded-lg">
          {questionTypeOptions.map(type => (
            <button
              key={type}
              type="button"
              onClick={() => handleTagToggle(type, 'question_types')}
              className={`px-3 py-1 rounded-full text-sm transition-all flex-shrink-0 ${
                formData.question_types.includes(type)
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
          <Tag className="w-4 h-4" />
          التقسيم الموضوعي
        </label>
        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 border border-gray-200 rounded-lg">
          {subjectOptions.map(subject => (
            <button
              key={subject}
              type="button"
              onClick={() => handleTagToggle(subject, 'subject_classification')}
              className={`px-3 py-1 rounded-full text-sm transition-all flex-shrink-0 ${
                formData.subject_classification.includes(subject)
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {subject}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Users className="w-4 h-4" />
            المكلف بالدراسة
          </label>
          <select
            value={formData.study_assignee}
            onChange={(e) => setFormData(prev => ({ ...prev, study_assignee: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">اختر المكلف بالدراسة</option>
            {assigneeOptions.map(assignee => (
              <option key={assignee} value={assignee}>{assignee}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            طول المادة بعد الدراسة
          </label>
          <input
            type="text"
            value={formData.duration_after_study}
            onChange={(e) => setFormData(prev => ({ ...prev, duration_after_study: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="مثال: 01:15:30"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          نص التفريغ
        </label>
        <textarea
          value={formData.transcription_text}
          onChange={(e) => setFormData(prev => ({ ...prev, transcription_text: e.target.value }))}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
          placeholder="أدخل نص تفريغ الشريط هنا..."
        />
      </div>
    </div>
  );

  const renderEditingSection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Users className="w-4 h-4" />
            المكلف بالتحرير الصوتي
          </label>
          <select
            value={formData.editing_assignee}
            onChange={(e) => setFormData(prev => ({ ...prev, editing_assignee: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">اختر المكلف بالتحرير</option>
            {assigneeOptions.map(assignee => (
              <option key={assignee} value={assignee}>{assignee}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            طول المادة بعد التحرير الصوتي
          </label>
          <input
            type="text"
            value={formData.duration_after_editing}
            onChange={(e) => setFormData(prev => ({ ...prev, duration_after_editing: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="مثال: 01:12:45"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
          <Zap className="w-4 h-4" />
          نوع الشوشرة
        </label>
        <select
          value={formData.noise_type}
          onChange={(e) => setFormData(prev => ({ ...prev, noise_type: e.target.value as NoiseType }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="">اختر نوع الشوشرة</option>
          {Object.values(NoiseType).map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            يوجد ماركات تحتاج إزالة محتوى
          </label>
          <div className="flex items-center gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="has_content_markers"
                checked={formData.has_content_markers === true}
                onChange={() => setFormData(prev => ({ ...prev, has_content_markers: true }))}
                className="mr-2"
              />
              نعم
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="has_content_markers"
                checked={formData.has_content_markers === false}
                onChange={() => setFormData(prev => ({ ...prev, has_content_markers: false }))}
                className="mr-2"
              />
              لا
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Tag className="w-4 h-4" />
            يوجد ماركات
          </label>
          <div className="flex items-center gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="has_markers"
                checked={formData.has_markers === true}
                onChange={() => setFormData(prev => ({ ...prev, has_markers: true }))}
                className="mr-2"
              />
              نعم
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="has_markers"
                checked={formData.has_markers === false}
                onChange={() => setFormData(prev => ({ ...prev, has_markers: false }))}
                className="mr-2"
              />
              لا
            </label>
          </div>
        </div>
      </div>
    </div>
  );

  const renderBroadcastSection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            التقييم من ناحية إمكانية البث
          </label>
          <select
            value={formData.broadcast_evaluation}
            onChange={(e) => setFormData(prev => ({ ...prev, broadcast_evaluation: e.target.value as BroadcastEvaluation }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="">اختر التقييم</option>
            {Object.values(BroadcastEvaluation).map(evaluation => (
              <option key={evaluation} value={evaluation}>{evaluation}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <Star className="w-4 h-4" />
            تقييم المادة (من 1 إلى 5)
          </label>
          <select
            value={formData.material_rating}
            onChange={(e) => setFormData(prev => ({ ...prev, material_rating: parseInt(e.target.value) }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value={0}>اختر التقييم</option>
            {[1, 2, 3, 4, 5].map(rating => (
              <option key={rating} value={rating}>{rating}</option>
            ))}
          </select>
        </div>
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
        {/* Sidebar */}
        <div className="w-80 bg-gray-50 border-r border-gray-200 flex flex-col flex-shrink-0">
          <div className="p-6 border-b border-gray-200 flex-shrink-0">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Edit className="w-5 h-5 text-blue-600" />
              تعديل الشريط رقم {tape.tape_number}
            </h2>
            <p className="text-sm text-gray-600 mt-1">تحديث بيانات الشريط في الأقسام التالية</p>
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
                  className={`w-full text-right p-4 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-white shadow-md border-2 border-blue-200'
                      : 'hover:bg-white hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${section.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-gray-900">{section.title}</h3>
                        {isCompleted && (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{section.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-gray-200 flex-shrink-0">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>التقدم</span>
              <span>{sections.filter(s => getCompletionStatus(s.id)).length}/{sections.length}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${(sections.filter(s => getCompletionStatus(s.id)).length / sections.length) * 100}%`
                }}
              />
            </div>
          </div>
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
                          {currentSection?.title}
                        </h3>
                        <p className="text-sm text-gray-600">{currentSection?.description}</p>
                      </div>
                    </>
                  );
                })()}
              </div>
              <button
                onClick={onCancel}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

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
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {isSubmitting ? 'جاري التحديث...' : 'حفظ التغييرات'}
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