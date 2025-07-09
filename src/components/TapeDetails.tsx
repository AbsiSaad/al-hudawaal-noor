import React from 'react';
import { X, Clock, Star, Tag, FileText, Link as LinkIcon, MapPin, Download, Calendar, Users, Zap, CheckCircle, AlertCircle } from 'lucide-react';
import { Tape, AudioQuality, NoiseType, BroadcastEvaluation } from '../types/Tape';
import { logTapeActivity } from '../services/activityLogService';

interface TapeDetailsProps {
  tape: Tape;
  onClose: () => void;
}

export const TapeDetails: React.FC<TapeDetailsProps> = ({ tape, onClose }) => {
  // تسجيل نشاط العرض عند فتح التفاصيل
  React.useEffect(() => {
    logTapeActivity.view(tape.tape_number, {
      category: tape.category,
      duration: tape.duration
    });
  }, [tape.tape_number, tape.category, tape.duration]);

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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold text-gray-900">
                شريط رقم {tape.tape_number}
              </h2>
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(tape.category)}`}>
                {tape.category}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-gray-500" />
                <div>
                  <span className="text-sm font-medium text-gray-700">الطول الزمني:</span>
                  <p className="text-lg font-semibold text-gray-900">{tape.duration}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Star className="w-5 h-5 text-gray-500" />
                <div>
                  <span className="text-sm font-medium text-gray-700">جودة الصوت:</span>
                  <p className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${getQualityColor(tape.audio_quality)}`}>
                    {tape.audio_quality}
                  </p>
                </div>
              </div>

              {tape.sequence_relation && (
                <div className="flex items-center gap-3">
                  <LinkIcon className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">العلاقة التسلسلية:</span>
                    <p className="text-gray-900">{tape.sequence_relation}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {tape.noise_type && (
                <div className="flex items-center gap-3">
                  <Zap className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">نوع الشوشرة:</span>
                    <p className="text-gray-900">{tape.noise_type}</p>
                  </div>
                </div>
              )}

              {tape.broadcast_evaluation && (
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">تقييم إمكانية البث:</span>
                    <p className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      tape.broadcast_evaluation === BroadcastEvaluation.EXCELLENT ? 'bg-green-100 text-green-700' :
                      tape.broadcast_evaluation === BroadcastEvaluation.GOOD ? 'bg-blue-100 text-blue-700' :
                      tape.broadcast_evaluation === BroadcastEvaluation.ACCEPTABLE ? 'bg-yellow-100 text-yellow-700' :
                      tape.broadcast_evaluation === BroadcastEvaluation.NEEDS_WORK ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {tape.broadcast_evaluation}
                    </p>
                  </div>
                </div>
              )}

              {tape.material_rating > 0 && (
                <div className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">تقييم المادة:</span>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < tape.material_rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                          }`}
                        />
                      ))}
                      <span className="text-sm text-gray-600 mr-2">({tape.material_rating}/5)</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* الروابط الجديدة */}
          {(tape.source_link || tape.raw_link || tape.ready_link) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {tape.source_link && (
                <div className="flex items-center gap-3">
                  <LinkIcon className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">رابط المصدر:</span>
                    <a
                      href={tape.source_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 underline text-sm block"
                    >
                      دعوتنا أولاً
                    </a>
                  </div>
                </div>
              )}

              {tape.raw_link && (
                <div className="flex items-center gap-3">
                  <LinkIcon className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">رابط الخام:</span>
                    <a
                      href={tape.raw_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 underline text-sm block"
                    >
                      قوقل درايف
                    </a>
                  </div>
                </div>
              )}

              {tape.ready_link && (
                <div className="flex items-center gap-3">
                  <LinkIcon className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">رابط الجاهز:</span>
                    <a
                      href={tape.ready_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 underline text-sm block"
                    >
                      قوقل درايف
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* معلومات المعالجة */}
          {(tape.duration_after_study || tape.duration_after_editing || tape.study_assignee || tape.editing_assignee) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tape.duration_after_study && (
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">طول المادة بعد الدراسة:</span>
                    <p className="text-gray-900">{tape.duration_after_study}</p>
                  </div>
                </div>
              )}

              {tape.duration_after_editing && (
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">طول المادة بعد التحرير:</span>
                    <p className="text-gray-900">{tape.duration_after_editing}</p>
                  </div>
                </div>
              )}

              {tape.study_assignee && (
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">المكلف بالدراسة:</span>
                    <p className="text-gray-900">{tape.study_assignee}</p>
                  </div>
                </div>
              )}

              {tape.editing_assignee && (
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">المكلف بالتحرير:</span>
                    <p className="text-gray-900">{tape.editing_assignee}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* الماركات والموضوع الرئيسي */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-gray-500" />
              <div>
                <span className="text-sm font-medium text-gray-700">ماركات المحتوى:</span>
                <p className={`text-sm ${tape.has_content_markers ? 'text-red-600' : 'text-green-600'}`}>
                  {tape.has_content_markers ? 'يوجد ماركات تحتاج إزالة' : 'لا يوجد ماركات'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Tag className="w-5 h-5 text-gray-500" />
              <div>
                <span className="text-sm font-medium text-gray-700">الماركات:</span>
                <p className={`text-sm ${tape.has_markers ? 'text-blue-600' : 'text-gray-600'}`}>
                  {tape.has_markers ? 'يوجد ماركات' : 'لا يوجد ماركات'}
                </p>
              </div>
            </div>

            {tape.main_topic && (
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-gray-500" />
                <div>
                  <span className="text-sm font-medium text-gray-700">الموضوع الرئيسي:</span>
                  <p className="text-gray-900 text-sm">{tape.main_topic}</p>
                </div>
              </div>
            )}
            <div className="space-y-4">
              {tape.source_location && (
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">مكان التحميل:</span>
                    <p className="text-gray-900">{tape.source_location}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gray-500" />
                <div>
                  <span className="text-sm font-medium text-gray-700">تاريخ الإضافة:</span>
                  <p className="text-gray-900">
                    {new Date(tape.created_at).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              </div>

              {tape.download_link && (
                <div className="flex items-center gap-3">
                  <Download className="w-5 h-5 text-gray-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-700">رابط التحميل:</span>
                    <a
                      href={tape.download_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 underline break-all"
                    >
                      {tape.download_link}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {tape.material_classification.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Tag className="w-5 h-5 text-gray-500" />
                <h3 className="text-lg font-semibold text-gray-900">التقسيم الموضوعي للمادة</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {tape.material_classification.map((classification, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                  >
                    {classification}
                  </span>
                ))}
              </div>
            </div>
          )}

          {tape.question_types.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Tag className="w-5 h-5 text-gray-500" />
                <h3 className="text-lg font-semibold text-gray-900">أنواع الأسئلة</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {tape.question_types.map((type, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>
          )}

          {tape.subject_classification.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-gray-500" />
                <h3 className="text-lg font-semibold text-gray-900">التصنيف الموضوعي</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {tape.subject_classification.map((subject, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium"
                  >
                    {subject}
                  </span>
                ))}
              </div>
            </div>
          )}

          {tape.transcription_text && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-gray-500" />
                <h3 className="text-lg font-semibold text-gray-900">نص التفريغ</h3>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                <p className="text-gray-800 leading-relaxed text-right">
                  {tape.transcription_text}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-200">
          <div className="flex justify-center">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};