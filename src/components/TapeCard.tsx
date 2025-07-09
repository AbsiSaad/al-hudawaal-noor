import React from 'react';
import { Clock, Download, MapPin, Star, Tag, FileText, Link as LinkIcon, Edit, Trash2, Users, Zap, CheckCircle, AlertCircle, Calendar, Play, Eye, Award, Target } from 'lucide-react';
import { Tape, AudioQuality, BroadcastEvaluation, NoiseType } from '../types/Tape';

interface TapeCardProps {
  tape: Tape;
  onViewDetails: (tape: Tape) => void;
  onEdit?: (tape: Tape) => void;
  onDelete?: (tape: Tape) => void;
}

export const TapeCard: React.FC<TapeCardProps> = ({ tape, onViewDetails, onEdit, onDelete }) => {
  const getQualityColor = (quality: AudioQuality) => {
    switch (quality) {
      case AudioQuality.EXCELLENT: return 'text-green-600 bg-green-50 border-green-200';
      case AudioQuality.GOOD: return 'text-blue-600 bg-blue-50 border-blue-200';
      case AudioQuality.AVERAGE: return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case AudioQuality.POOR: return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'درس': 'bg-purple-100 text-purple-700 border-purple-200',
      'فتاوى': 'bg-orange-100 text-orange-700 border-orange-200',
      'مناظرة': 'bg-red-100 text-red-700 border-red-200',
      'لقاء مفتوح': 'bg-green-100 text-green-700 border-green-200',
      'ندوة': 'bg-blue-100 text-blue-700 border-blue-200',
      'محاضرة': 'bg-indigo-100 text-indigo-700 border-indigo-200'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getBroadcastColor = (evaluation: string) => {
    switch (evaluation) {
      case BroadcastEvaluation.EXCELLENT: return 'text-green-600 bg-green-50';
      case BroadcastEvaluation.GOOD: return 'text-blue-600 bg-blue-50';
      case BroadcastEvaluation.ACCEPTABLE: return 'text-yellow-600 bg-yellow-50';
      case BroadcastEvaluation.NEEDS_WORK: return 'text-orange-600 bg-orange-50';
      case BroadcastEvaluation.NOT_SUITABLE: return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getNoiseColor = (noiseType: string) => {
    const colors = {
      [NoiseType.STORAGE_DEVICE]: 'text-purple-600 bg-purple-50',
      [NoiseType.RECORDING_ENVIRONMENT]: 'text-blue-600 bg-blue-50',
      [NoiseType.AUDIENCE_TALK]: 'text-orange-600 bg-orange-50',
      [NoiseType.WEAK_MIC]: 'text-red-600 bg-red-50'
    };
    return colors[noiseType as NoiseType] || 'text-gray-600 bg-gray-50';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getProcessingProgress = () => {
    let progress = 0;
    let steps = 0;
    
    if (tape.duration_after_study) { progress++; }
    if (tape.duration_after_editing) { progress++; }
    if (tape.broadcast_evaluation) { progress++; }
    if (tape.material_rating > 0) { progress++; }
    
    steps = 4; // Total processing steps
    return { progress, steps, percentage: (progress / steps) * 100 };
  };

  const processingStatus = getProcessingProgress();

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-200/50 overflow-hidden group hover-lift card-interactive animate-fade-in-up glass-effect">
      {/* Header Section */}
      <div className="p-4 border-b border-gray-100/50 hover-slide">
        <div className="flex items-start justify-between mb-3 animate-fade-in">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 animate-slide-in-right">
              <h3 className="text-lg font-bold gradient-text hover:scale-105 transition-all duration-300 text-shadow">
                شريط رقم {tape.tape_number}
              </h3>
              {tape.material_rating > 0 && (
                <div className="flex items-center gap-1 animate-bounce-in">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3 h-3 transition-all duration-300 hover-scale ${
                        i < tape.material_rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap animate-fade-in-up">
              <span className={`px-2 py-1 rounded-full text-xs font-medium border transition-all duration-300 hover-scale ${getCategoryColor(tape.category)}`}>
                {tape.category}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium border transition-all duration-300 hover-scale neon-glow ${getQualityColor(tape.audio_quality)}`}>
                <Star className="w-3 h-3 inline mr-1 animate-pulse-soft" />
                {tape.audio_quality}
              </span>
            </div>
          </div>
        </div>

        {/* Main Topic */}
        {tape.main_topic && (
          <div className="mb-3 p-2 bg-blue-50/80 backdrop-blur-sm rounded-lg border border-blue-200/50 hover-glow animate-fade-in-up glass-effect">
            <div className="flex items-center gap-2 mb-1 animate-slide-in-right">
              <Target className="w-3 h-3 text-blue-600 animate-pulse-soft" />
              <span className="text-xs font-medium text-blue-700">الموضوع الرئيسي:</span>
            </div>
            <p className="text-xs text-blue-800 font-medium animate-fade-in">{tape.main_topic}</p>
          </div>
        )}

        {/* Processing Progress */}
        <div className="mb-3 animate-fade-in-up">
          <div className="flex items-center justify-between mb-1 animate-slide-in-right">
            <span className="text-xs font-medium text-gray-700">حالة المعالجة</span>
            <span className="text-xs text-gray-600 animate-scale-in">{processingStatus.progress}/{processingStatus.steps}</span>
          </div>
          <div className="w-full bg-gray-200/80 rounded-full h-1.5 progress-bar glass-effect">
            <div
              className={`h-1.5 rounded-full transition-all duration-1000 ${
                processingStatus.percentage === 100 ? 'bg-green-600' :
                processingStatus.percentage >= 75 ? 'bg-blue-600' :
                processingStatus.percentage >= 50 ? 'bg-yellow-600' : 'bg-orange-600'
              }`}
              style={{ width: `${processingStatus.percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 space-y-3 stagger-animation glass-effect">
        {/* Duration and Technical Info */}
        <div className="grid grid-cols-2 gap-3 animate-fade-in-up">
          <div className="flex items-center gap-2 text-gray-600 hover-scale transition-all duration-300">
            <Clock className="w-3 h-3 animate-pulse-soft" />
            <div>
              <span className="text-xs text-gray-500">الطول الأصلي</span>
              <p className="text-xs font-medium text-gray-900">{tape.duration}</p>
            </div>
          </div>
          
          {tape.duration_after_editing && (
            <div className="flex items-center gap-2 text-gray-600 hover-scale transition-all duration-300">
              <Zap className="w-3 h-3 animate-pulse-soft" />
              <div>
                <span className="text-xs text-gray-500">بعد التحرير</span>
                <p className="text-xs font-medium text-gray-900">{tape.duration_after_editing}</p>
              </div>
            </div>
          )}
        </div>

        {/* Sequence Relation */}
        {tape.sequence_relation && (
          <div className="flex items-center gap-2 text-gray-600 hover-scale transition-all duration-300 animate-fade-in-up">
            <LinkIcon className="w-3 h-3 animate-pulse-soft" />
            <div>
              <span className="text-xs text-gray-500">العلاقة التسلسلية</span>
              <p className="text-xs font-medium text-gray-900">{tape.sequence_relation}</p>
            </div>
          </div>
        )}

        {/* Broadcast Evaluation & Noise Type */}
        <div className="grid grid-cols-1 gap-2 animate-fade-in-up">
          {tape.broadcast_evaluation && (
            <div className="flex items-center gap-2 hover-scale transition-all duration-300">
              <CheckCircle className="w-3 h-3 text-gray-500 animate-pulse-soft" />
              <div className="flex-1">
                <span className="text-xs text-gray-500">تقييم البث</span>
                <div className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ml-2 transition-all duration-300 hover-scale ${getBroadcastColor(tape.broadcast_evaluation)}`}>
                  {tape.broadcast_evaluation}
                </div>
              </div>
            </div>
          )}

          {tape.noise_type && (
            <div className="flex items-center gap-2 hover-scale transition-all duration-300">
              <Zap className="w-3 h-3 text-gray-500 animate-pulse-soft" />
              <div className="flex-1">
                <span className="text-xs text-gray-500">نوع الشوشرة</span>
                <div className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ml-2 transition-all duration-300 hover-scale ${getNoiseColor(tape.noise_type)}`}>
                  {tape.noise_type}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Assignees */}
        {(tape.study_assignee || tape.editing_assignee) && (
          <div className="grid grid-cols-1 gap-2 animate-fade-in-up">
            {tape.study_assignee && (
              <div className="flex items-center gap-2 text-gray-600 hover-scale transition-all duration-300">
                <Users className="w-3 h-3 animate-pulse-soft" />
                <div>
                  <span className="text-xs text-gray-500">مكلف الدراسة</span>
                  <p className="text-xs font-medium text-gray-900">{tape.study_assignee}</p>
                </div>
              </div>
            )}
            {tape.editing_assignee && (
              <div className="flex items-center gap-2 text-gray-600 hover-scale transition-all duration-300">
                <Zap className="w-3 h-3 animate-pulse-soft" />
                <div>
                  <span className="text-xs text-gray-500">مكلف التحرير</span>
                  <p className="text-xs font-medium text-gray-900">{tape.editing_assignee}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Markers Status */}
        {(tape.has_markers || tape.has_content_markers) && (
          <div className="flex items-center gap-3 animate-fade-in-up">
            {tape.has_markers && (
              <div className="flex items-center gap-1 hover-scale transition-all duration-300">
                <Tag className="w-3 h-3 text-blue-600 animate-pulse-soft" />
                <span className="text-xs text-blue-600 font-medium">يوجد ماركات</span>
              </div>
            )}
            {tape.has_content_markers && (
              <div className="flex items-center gap-1 hover-scale transition-all duration-300">
                <AlertCircle className="w-3 h-3 text-red-600 animate-wiggle" />
                <span className="text-xs text-red-600 font-medium">ماركات محتوى</span>
              </div>
            )}
          </div>
        )}

        {/* Source Location */}
        {tape.source_location && (
          <div className="flex items-center gap-2 text-gray-600 hover-scale transition-all duration-300 animate-fade-in-up">
            <MapPin className="w-3 h-3 animate-pulse-soft" />
            <div>
              <span className="text-xs text-gray-500">مصدر التحميل</span>
              <p className="text-xs font-medium text-gray-900">{tape.source_location}</p>
            </div>
          </div>
        )}

        {/* Material Classifications */}
        {tape.material_classification.length > 0 && (
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-2 mb-1 animate-slide-in-right">
              <Target className="w-3 h-3 text-gray-500 animate-pulse-soft" />
              <span className="text-xs font-medium text-gray-700">التقسيم الموضوعي:</span>
            </div>
            <div className="flex flex-wrap gap-1 stagger-animation">
              {tape.material_classification.slice(0, 2).map((classification, index) => (
                <span
                  key={index}
                  className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium hover-scale transition-all duration-300"
                >
                  {classification}
                </span>
              ))}
              {tape.material_classification.length > 2 && (
                <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium hover-scale transition-all duration-300 animate-bounce-in">
                  +{tape.material_classification.length - 2}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Question Types */}
        {tape.question_types.length > 0 && (
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-2 mb-1 animate-slide-in-right">
              <Tag className="w-3 h-3 text-gray-500 animate-pulse-soft" />
              <span className="text-xs font-medium text-gray-700">أنواع الأسئلة:</span>
            </div>
            <div className="flex flex-wrap gap-1 stagger-animation">
              {tape.question_types.slice(0, 3).map((type, index) => (
                <span
                  key={index}
                  className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium hover-scale transition-all duration-300"
                >
                  {type}
                </span>
              ))}
              {tape.question_types.length > 3 && (
                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium hover-scale transition-all duration-300 animate-bounce-in">
                  +{tape.question_types.length - 3}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Subject Classification */}
        {tape.subject_classification.length > 0 && (
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-2 mb-1 animate-slide-in-right">
              <FileText className="w-3 h-3 text-gray-500 animate-pulse-soft" />
              <span className="text-xs font-medium text-gray-700">التصنيف الموضوعي:</span>
            </div>
            <div className="flex flex-wrap gap-1 stagger-animation">
              {tape.subject_classification.slice(0, 2).map((subject, index) => (
                <span
                  key={index}
                  className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium hover-scale transition-all duration-300"
                >
                  {subject}
                </span>
              ))}
              {tape.subject_classification.length > 2 && (
                <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium hover-scale transition-all duration-300 animate-bounce-in">
                  +{tape.subject_classification.length - 2}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Transcription Preview */}
        {tape.transcription_text && (
          <div className="bg-gray-50/80 backdrop-blur-sm rounded-lg p-2 border hover-glow transition-all duration-300 animate-fade-in-up glass-effect">
            <div className="flex items-center gap-2 mb-1 animate-slide-in-right">
              <FileText className="w-3 h-3 text-gray-500 animate-pulse-soft" />
              <span className="text-xs font-medium text-gray-700">نص التفريغ:</span>
            </div>
            <p className="text-xs text-gray-800 line-clamp-2 leading-relaxed animate-fade-in">
              {tape.transcription_text.substring(0, 100)}
              {tape.transcription_text.length > 100 && '...'}
            </p>
          </div>
        )}

        {/* Creation Date */}
        <div className="flex items-center gap-2 text-gray-500 text-xs hover-scale transition-all duration-300 animate-fade-in-up">
          <Calendar className="w-3 h-3 animate-pulse-soft" />
          <span>أُضيف في {formatDate(tape.created_at)}</span>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-3 bg-gray-50/60 backdrop-blur-md border-t border-gray-200/50 hover-slide glass-effect">
        <div className="flex items-center justify-between mb-2 animate-fade-in-up">
          <button
            onClick={() => onViewDetails(tape)}
            className="flex items-center gap-2 text-green-600 hover:text-green-700 font-medium text-xs transition-all duration-300 hover-scale neon-glow"
          >
            <Eye className="w-3 h-3 animate-pulse-soft" />
            عرض التفاصيل الكاملة
          </button>
          
          {/* Links */}
          <div className="flex items-center gap-1 stagger-animation">
            {tape.source_link && (
              <a
                href={tape.source_link}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50/80 rounded-lg transition-all duration-300 hover-scale hover-glow glass-effect"
                title="رابط المصدر"
              >
                <LinkIcon className="w-3 h-3 animate-pulse-soft" />
              </a>
            )}
            {tape.ready_link && (
              <a
                href={tape.ready_link}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-green-600 hover:text-green-700 hover:bg-green-50/80 rounded-lg transition-all duration-300 hover-scale hover-glow glass-effect neon-glow"
                title="رابط الجاهز"
              >
                <Play className="w-3 h-3 animate-pulse-soft" />
              </a>
            )}
            {tape.download_link && (
              <a
                href={tape.download_link}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-purple-600 hover:text-purple-700 hover:bg-purple-50/80 rounded-lg transition-all duration-300 hover-scale hover-glow glass-effect"
                title="تحميل"
              >
                <Download className="w-3 h-3 animate-pulse-soft" />
              </a>
            )}
          </div>
        </div>
        
        {/* Edit/Delete Actions */}
        {(onEdit || onDelete) && (
          <div className="flex justify-center gap-2 pt-2 border-t border-gray-200/50 stagger-animation">
            {onEdit && (
              <button
                onClick={() => onEdit(tape)}
                className="flex items-center gap-1 px-3 py-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50/80 rounded-lg transition-all duration-300 text-xs font-medium hover-lift hover-glow glass-effect"
              >
                <Edit className="w-3 h-3 animate-pulse-soft" />
                تعديل
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(tape)}
                className="flex items-center gap-1 px-3 py-1.5 text-red-600 hover:text-red-700 hover:bg-red-50/80 rounded-lg transition-all duration-300 text-xs font-medium hover-lift hover-glow glass-effect"
              >
                <Trash2 className="w-3 h-3 animate-wiggle" />
                حذف
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};