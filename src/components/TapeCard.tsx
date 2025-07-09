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
      case AudioQuality.EXCELLENT: return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case AudioQuality.GOOD: return 'text-blue-700 bg-blue-50 border-blue-200';
      case AudioQuality.AVERAGE: return 'text-amber-700 bg-amber-50 border-amber-200';
      case AudioQuality.POOR: return 'text-red-700 bg-red-50 border-red-200';
      default: return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'درس': 'bg-violet-50 text-violet-700 border-violet-200',
      'فتاوى': 'bg-orange-50 text-orange-700 border-orange-200',
      'مناظرة': 'bg-rose-50 text-rose-700 border-rose-200',
      'لقاء مفتوح': 'bg-teal-50 text-teal-700 border-teal-200',
      'ندوة': 'bg-sky-50 text-sky-700 border-sky-200',
      'محاضرة': 'bg-indigo-50 text-indigo-700 border-indigo-200'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  const getBroadcastColor = (evaluation: string) => {
    switch (evaluation) {
      case BroadcastEvaluation.EXCELLENT: return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case BroadcastEvaluation.GOOD: return 'text-blue-700 bg-blue-50 border-blue-200';
      case BroadcastEvaluation.ACCEPTABLE: return 'text-amber-700 bg-amber-50 border-amber-200';
      case BroadcastEvaluation.NEEDS_WORK: return 'text-orange-700 bg-orange-50 border-orange-200';
      case BroadcastEvaluation.NOT_SUITABLE: return 'text-red-700 bg-red-50 border-red-200';
      default: return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  const getNoiseColor = (noiseType: string) => {
    const colors = {
      [NoiseType.STORAGE_DEVICE]: 'text-purple-700 bg-purple-50 border-purple-200',
      [NoiseType.RECORDING_ENVIRONMENT]: 'text-blue-700 bg-blue-50 border-blue-200',
      [NoiseType.AUDIENCE_TALK]: 'text-orange-700 bg-orange-50 border-orange-200',
      [NoiseType.WEAK_MIC]: 'text-red-700 bg-red-50 border-red-200'
    };
    return colors[noiseType as NoiseType] || 'text-gray-700 bg-gray-50 border-gray-200';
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
    
    steps = 4;
    return { progress, steps, percentage: (progress / steps) * 100 };
  };

  const processingStatus = getProcessingProgress();

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 overflow-hidden group hover:border-green-200 animate-fade-in-up">
      {/* Compact Header */}
      <div className="p-4 border-b border-gray-50">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-gray-900 hover:text-green-600 transition-colors duration-200">
              شريط رقم {tape.tape_number}
            </h3>
            {tape.material_rating > 0 && (
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 transition-all duration-200 ${
                      i < tape.material_rating ? 'text-amber-400 fill-current' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded-md text-xs font-medium border transition-all duration-200 ${getCategoryColor(tape.category)}`}>
              {tape.category}
            </span>
            <span className={`px-2 py-1 rounded-md text-xs font-medium border transition-all duration-200 ${getQualityColor(tape.audio_quality)}`}>
              {tape.audio_quality}
            </span>
          </div>
        </div>

        {/* Processing Progress Bar */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-gray-600 min-w-fit">المعالجة:</span>
          <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                processingStatus.percentage === 100 ? 'bg-emerald-500' :
                processingStatus.percentage >= 75 ? 'bg-blue-500' :
                processingStatus.percentage >= 50 ? 'bg-amber-500' : 'bg-orange-500'
              }`}
              style={{ width: `${processingStatus.percentage}%` }}
            />
          </div>
          <span className="text-xs text-gray-500 min-w-fit">{processingStatus.progress}/{processingStatus.steps}</span>
        </div>

        {/* Main Topic */}
        {tape.main_topic && (
          <div className="bg-blue-50 border border-blue-100 rounded-md p-2 mb-2">
            <div className="flex items-center gap-1 mb-1">
              <Target className="w-3 h-3 text-blue-600" />
              <span className="text-xs font-medium text-blue-700">الموضوع:</span>
            </div>
            <p className="text-xs text-blue-800 font-medium leading-relaxed">{tape.main_topic}</p>
          </div>
        )}
      </div>

      {/* Content Grid */}
      <div className="p-4 space-y-3">
        {/* Key Information Row */}
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="flex items-center gap-1 text-gray-600">
            <Clock className="w-3 h-3 text-gray-400" />
            <div>
              <span className="text-gray-500">الطول:</span>
              <p className="font-medium text-gray-900">{tape.duration}</p>
            </div>
          </div>
          
          {tape.duration_after_editing && (
            <div className="flex items-center gap-1 text-gray-600">
              <Zap className="w-3 h-3 text-gray-400" />
              <div>
                <span className="text-gray-500">محرر:</span>
                <p className="font-medium text-gray-900">{tape.duration_after_editing}</p>
              </div>
            </div>
          )}

          {tape.sequence_relation && (
            <div className="flex items-center gap-1 text-gray-600">
              <LinkIcon className="w-3 h-3 text-gray-400" />
              <div>
                <span className="text-gray-500">التسلسل:</span>
                <p className="font-medium text-gray-900 truncate">{tape.sequence_relation}</p>
              </div>
            </div>
          )}
        </div>

        {/* Status Indicators */}
        <div className="flex items-center gap-2 flex-wrap">
          {tape.broadcast_evaluation && (
            <span className={`px-2 py-1 rounded-md text-xs font-medium border ${getBroadcastColor(tape.broadcast_evaluation)}`}>
              <CheckCircle className="w-3 h-3 inline ml-1" />
              {tape.broadcast_evaluation}
            </span>
          )}

          {tape.noise_type && (
            <span className={`px-2 py-1 rounded-md text-xs font-medium border ${getNoiseColor(tape.noise_type)}`}>
              <Zap className="w-3 h-3 inline ml-1" />
              {tape.noise_type}
            </span>
          )}

          {tape.has_markers && (
            <span className="px-2 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-md text-xs font-medium">
              <Tag className="w-3 h-3 inline ml-1" />
              ماركات
            </span>
          )}

          {tape.has_content_markers && (
            <span className="px-2 py-1 bg-red-50 text-red-700 border border-red-200 rounded-md text-xs font-medium">
              <AlertCircle className="w-3 h-3 inline ml-1" />
              محتوى
            </span>
          )}
        </div>

        {/* Assignees */}
        {(tape.study_assignee || tape.editing_assignee) && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            {tape.study_assignee && (
              <div className="flex items-center gap-1 text-gray-600">
                <Users className="w-3 h-3 text-gray-400" />
                <div>
                  <span className="text-gray-500">دراسة:</span>
                  <p className="font-medium text-gray-900 truncate">{tape.study_assignee}</p>
                </div>
              </div>
            )}
            {tape.editing_assignee && (
              <div className="flex items-center gap-1 text-gray-600">
                <Zap className="w-3 h-3 text-gray-400" />
                <div>
                  <span className="text-gray-500">تحرير:</span>
                  <p className="font-medium text-gray-900 truncate">{tape.editing_assignee}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Classifications */}
        {(tape.material_classification.length > 0 || tape.question_types.length > 0 || tape.subject_classification.length > 0) && (
          <div className="space-y-2">
            {tape.material_classification.length > 0 && (
              <div>
                <span className="text-xs text-gray-500 mb-1 block">التقسيم الموضوعي:</span>
                <div className="flex flex-wrap gap-1">
                  {tape.material_classification.slice(0, 3).map((classification, index) => (
                    <span
                      key={index}
                      className="px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-xs"
                    >
                      {classification}
                    </span>
                  ))}
                  {tape.material_classification.length > 3 && (
                    <span className="px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-xs">
                      +{tape.material_classification.length - 3}
                    </span>
                  )}
                </div>
              </div>
            )}

            {tape.question_types.length > 0 && (
              <div>
                <span className="text-xs text-gray-500 mb-1 block">أنواع الأسئلة:</span>
                <div className="flex flex-wrap gap-1">
                  {tape.question_types.slice(0, 4).map((type, index) => (
                    <span
                      key={index}
                      className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded text-xs"
                    >
                      {type}
                    </span>
                  ))}
                  {tape.question_types.length > 4 && (
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded text-xs">
                      +{tape.question_types.length - 4}
                    </span>
                  )}
                </div>
              </div>
            )}

            {tape.subject_classification.length > 0 && (
              <div>
                <span className="text-xs text-gray-500 mb-1 block">التصنيف الموضوعي:</span>
                <div className="flex flex-wrap gap-1">
                  {tape.subject_classification.slice(0, 3).map((subject, index) => (
                    <span
                      key={index}
                      className="px-2 py-0.5 bg-teal-50 text-teal-700 border border-teal-200 rounded text-xs"
                    >
                      {subject}
                    </span>
                  ))}
                  {tape.subject_classification.length > 3 && (
                    <span className="px-2 py-0.5 bg-teal-50 text-teal-700 border border-teal-200 rounded text-xs">
                      +{tape.subject_classification.length - 3}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Transcription Preview */}
        {tape.transcription_text && (
          <div className="bg-gray-50 border border-gray-100 rounded-md p-2">
            <div className="flex items-center gap-1 mb-1">
              <FileText className="w-3 h-3 text-gray-400" />
              <span className="text-xs font-medium text-gray-600">نص التفريغ:</span>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed line-clamp-2">
              {tape.transcription_text.substring(0, 120)}
              {tape.transcription_text.length > 120 && '...'}
            </p>
          </div>
        )}

        {/* Source and Date */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
          <div className="flex items-center gap-1">
            {tape.source_location && (
              <>
                <MapPin className="w-3 h-3" />
                <span>{tape.source_location}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>{formatDate(tape.created_at)}</span>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-3 bg-gray-50/50 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <button
            onClick={() => onViewDetails(tape)}
            className="flex items-center gap-1 text-green-600 hover:text-green-700 font-medium text-xs transition-colors duration-200 hover:bg-green-50 px-2 py-1 rounded"
          >
            <Eye className="w-3 h-3" />
            عرض التفاصيل
          </button>
          
          <div className="flex items-center gap-1">
            {/* Links */}
            {tape.source_link && (
              <a
                href={tape.source_link}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors duration-200"
                title="رابط المصدر"
              >
                <LinkIcon className="w-3 h-3" />
              </a>
            )}
            {tape.ready_link && (
              <a
                href={tape.ready_link}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors duration-200"
                title="رابط الجاهز"
              >
                <Play className="w-3 h-3" />
              </a>
            )}
            {tape.download_link && (
              <a
                href={tape.download_link}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded transition-colors duration-200"
                title="تحميل"
              >
                <Download className="w-3 h-3" />
              </a>
            )}

            {/* Edit/Delete Actions */}
            {onEdit && (
              <button
                onClick={() => onEdit(tape)}
                className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors duration-200"
                title="تعديل"
              >
                <Edit className="w-3 h-3" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(tape)}
                className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors duration-200"
                title="حذف"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};