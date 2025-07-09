import React, { useState, useEffect } from 'react';
import { BarChart3, Clock, Star, Tag, TrendingUp, Users, Zap, CheckCircle, AlertCircle, Calendar, FileText, MapPin, Download, Activity, PieChart, Target, Award, FileDown } from 'lucide-react';
import { Tape, Category, AudioQuality, NoiseType, BroadcastEvaluation } from '../types/Tape';
import { exportDashboardAnalytics } from '../utils/exportUtils';

interface DashboardProps {
  tapes: Tape[];
}

interface AnalyticsData {
  totalTapes: number;
  totalDuration: string;
  averageDuration: string;
  categoryStats: Array<{ category: string; count: number; percentage: string; duration: string }>;
  qualityStats: Array<{ quality: string; count: number; percentage: string }>;
  topQuestionTypes: Array<{ type: string; count: number }>;
  assigneeStats: {
    study: Array<{ assignee: string; count: number; avgRating: number }>;
    editing: Array<{ assignee: string; count: number; avgRating: number }>;
  };
  broadcastStats: Array<{ evaluation: string; count: number; percentage: string }>;
  noiseStats: Array<{ type: string; count: number; percentage: string }>;
  ratingDistribution: Array<{ rating: number; count: number; percentage: string }>;
  monthlyStats: Array<{ month: string; count: number }>;
  processingStats: {
    withStudyDuration: number;
    withEditingDuration: number;
    withMarkers: number;
    withContentMarkers: number;
  };
  topSubjects: Array<{ subject: string; count: number }>;
  materialClassificationStats: Array<{ classification: string; count: number }>;
}

export const Dashboard: React.FC<DashboardProps> = ({ tapes }) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState<'all' | '30d' | '90d' | '1y'>('all');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    calculateAnalytics();
  }, [tapes, selectedTimeRange]);

  const calculateAnalytics = () => {
    setLoading(true);
    
    // Filter tapes based on time range
    const filteredTapes = filterTapesByTimeRange(tapes, selectedTimeRange);
    
    const totalDuration = getTotalDuration(filteredTapes);
    const averageDuration = getAverageDuration(filteredTapes);
    
    const analytics: AnalyticsData = {
      totalTapes: filteredTapes.length,
      totalDuration: formatDuration(totalDuration),
      averageDuration: formatDuration(averageDuration),
      categoryStats: getCategoryStats(filteredTapes),
      qualityStats: getQualityStats(filteredTapes),
      topQuestionTypes: getTopQuestionTypes(filteredTapes),
      assigneeStats: getAssigneeStats(filteredTapes),
      broadcastStats: getBroadcastStats(filteredTapes),
      noiseStats: getNoiseStats(filteredTapes),
      ratingDistribution: getRatingDistribution(filteredTapes),
      monthlyStats: getMonthlyStats(filteredTapes),
      processingStats: getProcessingStats(filteredTapes),
      topSubjects: getTopSubjects(filteredTapes),
      materialClassificationStats: getMaterialClassificationStats(filteredTapes)
    };
    
    setAnalytics(analytics);
    setLoading(false);
  };

  const handleExportDashboard = (format: 'pdf' | 'excel') => {
    try {
      const filteredTapes = filterTapesByTimeRange(tapes, selectedTimeRange);
      exportDashboardAnalytics(filteredTapes, format);
      setNotification({ 
        message: `تم تصدير تحليلات لوحة التحكم بصيغة ${format === 'pdf' ? 'PDF' : 'Excel'} بنجاح`, 
        type: 'success' 
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('Dashboard export error:', error);
      setNotification({ 
        message: `حدث خطأ في تصدير التحليلات: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`, 
        type: 'error' 
      });
      setTimeout(() => setNotification(null), 5000);
    }
  };

  const filterTapesByTimeRange = (tapes: Tape[], range: string) => {
    if (range === 'all') return tapes;
    
    const now = new Date();
    const cutoffDate = new Date();
    
    switch (range) {
      case '30d':
        cutoffDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        cutoffDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
    }
    
    return tapes.filter(tape => new Date(tape.created_at) >= cutoffDate);
  };

  const getTotalDuration = (tapes: Tape[]) => {
    return tapes.reduce((total, tape) => {
      const [hours, minutes, seconds] = tape.duration.split(':').map(Number);
      return total + hours * 3600 + minutes * 60 + (seconds || 0);
    }, 0);
  };

  const getAverageDuration = (tapes: Tape[]) => {
    if (tapes.length === 0) return 0;
    return getTotalDuration(tapes) / tapes.length;
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCategoryStats = (tapes: Tape[]) => {
    const stats = tapes.reduce((acc, tape) => {
      if (!acc[tape.category]) {
        acc[tape.category] = { count: 0, duration: 0 };
      }
      acc[tape.category].count++;
      
      const [hours, minutes, seconds] = tape.duration.split(':').map(Number);
      acc[tape.category].duration += hours * 3600 + minutes * 60 + (seconds || 0);
      
      return acc;
    }, {} as Record<string, { count: number; duration: number }>);
    
    return Object.entries(stats).map(([category, data]) => ({
      category,
      count: data.count,
      percentage: ((data.count / tapes.length) * 100).toFixed(1),
      duration: formatDuration(data.duration)
    })).sort((a, b) => b.count - a.count);
  };

  const getQualityStats = (tapes: Tape[]) => {
    const stats = tapes.reduce((acc, tape) => {
      acc[tape.audio_quality] = (acc[tape.audio_quality] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(stats).map(([quality, count]) => ({
      quality,
      count,
      percentage: ((count / tapes.length) * 100).toFixed(1)
    })).sort((a, b) => b.count - a.count);
  };

  const getTopQuestionTypes = (tapes: Tape[]) => {
    const allTypes = tapes.flatMap(tape => tape.question_types);
    const typeCounts = allTypes.reduce((acc, type) => {
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(typeCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([type, count]) => ({ type, count }));
  };

  const getAssigneeStats = (tapes: Tape[]) => {
    const studyStats = {} as Record<string, { count: number; totalRating: number }>;
    const editingStats = {} as Record<string, { count: number; totalRating: number }>;
    
    tapes.forEach(tape => {
      if (tape.study_assignee) {
        if (!studyStats[tape.study_assignee]) {
          studyStats[tape.study_assignee] = { count: 0, totalRating: 0 };
        }
        studyStats[tape.study_assignee].count++;
        studyStats[tape.study_assignee].totalRating += tape.material_rating;
      }
      
      if (tape.editing_assignee) {
        if (!editingStats[tape.editing_assignee]) {
          editingStats[tape.editing_assignee] = { count: 0, totalRating: 0 };
        }
        editingStats[tape.editing_assignee].count++;
        editingStats[tape.editing_assignee].totalRating += tape.material_rating;
      }
    });
    
    return {
      study: Object.entries(studyStats).map(([assignee, data]) => ({
        assignee,
        count: data.count,
        avgRating: data.count > 0 ? (data.totalRating / data.count) : 0
      })).sort((a, b) => b.count - a.count).slice(0, 5),
      editing: Object.entries(editingStats).map(([assignee, data]) => ({
        assignee,
        count: data.count,
        avgRating: data.count > 0 ? (data.totalRating / data.count) : 0
      })).sort((a, b) => b.count - a.count).slice(0, 5)
    };
  };

  const getBroadcastStats = (tapes: Tape[]) => {
    const stats = tapes.reduce((acc, tape) => {
      if (tape.broadcast_evaluation) {
        acc[tape.broadcast_evaluation] = (acc[tape.broadcast_evaluation] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    const total = Object.values(stats).reduce((sum, count) => sum + count, 0);
    
    return Object.entries(stats).map(([evaluation, count]) => ({
      evaluation,
      count,
      percentage: total > 0 ? ((count / total) * 100).toFixed(1) : '0'
    })).sort((a, b) => b.count - a.count);
  };

  const getNoiseStats = (tapes: Tape[]) => {
    const stats = tapes.reduce((acc, tape) => {
      if (tape.noise_type) {
        acc[tape.noise_type] = (acc[tape.noise_type] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    const total = Object.values(stats).reduce((sum, count) => sum + count, 0);
    
    return Object.entries(stats).map(([type, count]) => ({
      type,
      count,
      percentage: total > 0 ? ((count / total) * 100).toFixed(1) : '0'
    })).sort((a, b) => b.count - a.count);
  };

  const getRatingDistribution = (tapes: Tape[]) => {
    const ratedTapes = tapes.filter(tape => tape.material_rating > 0);
    const stats = ratedTapes.reduce((acc, tape) => {
      acc[tape.material_rating] = (acc[tape.material_rating] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);
    
    return [1, 2, 3, 4, 5].map(rating => ({
      rating,
      count: stats[rating] || 0,
      percentage: ratedTapes.length > 0 ? (((stats[rating] || 0) / ratedTapes.length) * 100).toFixed(1) : '0'
    }));
  };

  const getMonthlyStats = (tapes: Tape[]) => {
    const monthlyData = tapes.reduce((acc, tape) => {
      const date = new Date(tape.created_at);
      const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      acc[monthKey] = (acc[monthKey] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(monthlyData)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 12)
      .map(([month, count]) => ({ month, count }));
  };

  const getProcessingStats = (tapes: Tape[]) => {
    return {
      withStudyDuration: tapes.filter(tape => tape.duration_after_study).length,
      withEditingDuration: tapes.filter(tape => tape.duration_after_editing).length,
      withMarkers: tapes.filter(tape => tape.has_markers).length,
      withContentMarkers: tapes.filter(tape => tape.has_content_markers).length
    };
  };

  const getTopSubjects = (tapes: Tape[]) => {
    const allSubjects = tapes.flatMap(tape => tape.subject_classification);
    const subjectCounts = allSubjects.reduce((acc, subject) => {
      acc[subject] = (acc[subject] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(subjectCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([subject, count]) => ({ subject, count }));
  };

  const getMaterialClassificationStats = (tapes: Tape[]) => {
    const allClassifications = tapes.flatMap(tape => tape.material_classification);
    const classificationCounts = allClassifications.reduce((acc, classification) => {
      acc[classification] = (acc[classification] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(classificationCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([classification, count]) => ({ classification, count }));
  };

  if (loading || !analytics) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-xl shadow-md border border-gray-200 animate-pulse">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-8 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg notification-enter hover-lift ${
          notification.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <CheckCircle className="w-5 h-5 animate-bounce-in" />
            ) : (
              <AlertCircle className="w-5 h-5 animate-wiggle" />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Time Range Filter */}
      <div className="bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-md border border-gray-200 hover-lift card-interactive animate-slide-in-right">
        <div className="flex items-center justify-between animate-fade-in mb-4">
          <h3 className="text-lg font-semibold gradient-text">فترة التحليل</h3>
          <div className="flex gap-2 stagger-animation">
            {[
              { key: 'all', label: 'الكل' },
              { key: '30d', label: '30 يوم' },
              { key: '90d', label: '90 يوم' },
              { key: '1y', label: 'سنة' }
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setSelectedTimeRange(key as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover-lift ${
                  selectedTimeRange === key
                    ? 'bg-green-600 text-white animate-glow'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover-scale'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 stagger-animation">
        <div className="bg-white/90 backdrop-blur-sm p-6 rounded-xl shadow-md border border-gray-200 hover-lift card-interactive">
          <div className="flex items-center justify-between animate-fade-in">
            <div>
              <p className="text-sm font-medium text-gray-600 animate-slide-in-right">إجمالي الأشرطة</p>
              <p className="text-3xl font-bold gradient-text animate-scale-in">{analytics.totalTapes}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full hover-rotate animate-bounce-in">
              <BarChart3 className="w-6 h-6 text-green-600 animate-pulse-soft" />
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm p-6 rounded-xl shadow-md border border-gray-200 hover-lift card-interactive">
          <div className="flex items-center justify-between animate-fade-in">
            <div>
              <p className="text-sm font-medium text-gray-600 animate-slide-in-right">إجمالي الوقت</p>
              <p className="text-2xl font-bold gradient-text animate-scale-in">{analytics.totalDuration}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full hover-rotate animate-bounce-in">
              <Clock className="w-6 h-6 text-blue-600 animate-pulse-soft" />
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm p-6 rounded-xl shadow-md border border-gray-200 hover-lift card-interactive">
          <div className="flex items-center justify-between animate-fade-in">
            <div>
              <p className="text-sm font-medium text-gray-600 animate-slide-in-right">متوسط الطول</p>
              <p className="text-2xl font-bold gradient-text animate-scale-in">{analytics.averageDuration}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full hover-rotate animate-bounce-in">
              <Activity className="w-6 h-6 text-purple-600 animate-pulse-soft" />
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm p-6 rounded-xl shadow-md border border-gray-200 hover-lift card-interactive">
          <div className="flex items-center justify-between animate-fade-in">
            <div>
              <p className="text-sm font-medium text-gray-600 animate-slide-in-right">متوسط التقييم</p>
              <p className="text-3xl font-bold gradient-text animate-scale-in">
                {(analytics.ratingDistribution.reduce((sum, item) => sum + (item.rating * item.count), 0) / 
                  analytics.ratingDistribution.reduce((sum, item) => sum + item.count, 0) || 0).toFixed(1)}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full hover-rotate animate-bounce-in">
              <Star className="w-6 h-6 text-yellow-600 animate-heartbeat" />
            </div>
          </div>
        </div>
      </div>

      {/* Processing Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 stagger-animation">
        <div className="bg-white/90 backdrop-blur-sm p-6 rounded-xl shadow-md border border-gray-200 hover-lift card-interactive">
          <div className="flex items-center justify-between animate-fade-in">
            <div>
              <p className="text-sm font-medium text-gray-600 animate-slide-in-right">مدروسة</p>
              <p className="text-2xl font-bold text-green-600 animate-scale-in">{analytics.processingStats.withStudyDuration}</p>
              <p className="text-xs text-gray-500 animate-fade-in">
                {((analytics.processingStats.withStudyDuration / analytics.totalTapes) * 100).toFixed(1)}%
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full hover-rotate animate-bounce-in">
              <FileText className="w-6 h-6 text-green-600 animate-pulse-soft" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">محررة</p>
              <p className="text-2xl font-bold text-blue-600">{analytics.processingStats.withEditingDuration}</p>
              <p className="text-xs text-gray-500">
                {((analytics.processingStats.withEditingDuration / analytics.totalTapes) * 100).toFixed(1)}%
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Zap className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">بها ماركات</p>
              <p className="text-2xl font-bold text-orange-600">{analytics.processingStats.withMarkers}</p>
              <p className="text-xs text-gray-500">
                {((analytics.processingStats.withMarkers / analytics.totalTapes) * 100).toFixed(1)}%
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <Tag className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">ماركات محتوى</p>
              <p className="text-2xl font-bold text-red-600">{analytics.processingStats.withContentMarkers}</p>
              <p className="text-xs text-gray-500">
                {((analytics.processingStats.withContentMarkers / analytics.totalTapes) * 100).toFixed(1)}%
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 stagger-animation">
        {/* Category Distribution */}
        <div className="bg-white/90 backdrop-blur-sm p-6 rounded-xl shadow-md border border-gray-200 hover-lift card-interactive">
          <h3 className="text-lg font-semibold gradient-text mb-4 flex items-center gap-2 animate-slide-in-right">
            <PieChart className="w-5 h-5 animate-pulse-soft" />
            توزيع التصنيفات
          </h3>
          <div className="space-y-3 stagger-animation">
            {analytics.categoryStats.map(({ category, count, percentage, duration }) => (
              <div key={category} className="space-y-2 animate-fade-in-up">
                <div className="flex items-center justify-between hover-scale transition-all duration-300">
                  <span className="text-sm font-medium text-gray-700">{category}</span>
                  <div className="text-right">
                    <span className="text-sm text-gray-600">{count} ({percentage}%)</span>
                    <p className="text-xs text-gray-500">{duration}</p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 progress-bar">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-1000"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audio Quality */}
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5" />
            جودة الصوت
          </h3>
          <div className="space-y-3">
            {analytics.qualityStats.map(({ quality, count, percentage }) => {
              const colors = {
                [AudioQuality.EXCELLENT]: 'bg-green-600',
                [AudioQuality.GOOD]: 'bg-blue-600',
                [AudioQuality.AVERAGE]: 'bg-yellow-600',
                [AudioQuality.POOR]: 'bg-red-600'
              };
              
              return (
                <div key={quality} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{quality}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className={`${colors[quality as AudioQuality]} h-2 rounded-full`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600 w-16 text-right">
                      {count} ({percentage}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Export buttons for dashboard */}
        <div className="flex items-center justify-center gap-3 pt-4 border-t border-gray-200">
          <button
            onClick={() => handleExportDashboard('pdf')}
            className="px-4 py-2 text-sm text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors duration-200 flex items-center gap-2 shadow-md hover-lift"
          >
            <FileDown className="w-4 h-4" />
            تصدير التحليلات PDF
          </button>
          <button
            onClick={() => handleExportDashboard('excel')}
            className="px-4 py-2 text-sm text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center gap-2 shadow-md hover-lift"
          >
            <FileDown className="w-4 h-4" />
            تصدير التحليلات Excel
          </button>
        </div>

        {/* Broadcast Evaluation */}
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            تقييم إمكانية البث
          </h3>
          <div className="space-y-3">
            {analytics.broadcastStats.map(({ evaluation, count, percentage }) => (
              <div key={evaluation} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{evaluation}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-16 text-right">
                    {count} ({percentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Noise Types */}
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5" />
            أنواع الشوشرة
          </h3>
          <div className="space-y-3">
            {analytics.noiseStats.map(({ type, count, percentage }) => (
              <div key={type} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{type}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-600 h-2 rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-16 text-right">
                    {count} ({percentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Study Assignees */}
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            أداء فريق الدراسة
          </h3>
          <div className="space-y-4">
            {analytics.assigneeStats.study.map(({ assignee, count, avgRating }) => (
              <div key={assignee} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{assignee}</p>
                  <p className="text-sm text-gray-600">{count} شريط</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.round(avgRating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600">{avgRating.toFixed(1)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Editing Assignees */}
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5" />
            أداء فريق التحرير
          </h3>
          <div className="space-y-4">
            {analytics.assigneeStats.editing.map(({ assignee, count, avgRating }) => (
              <div key={assignee} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{assignee}</p>
                  <p className="text-sm text-gray-600">{count} شريط</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.round(avgRating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600">{avgRating.toFixed(1)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rating Distribution */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5" />
          توزيع تقييمات المواد
        </h3>
        <div className="grid grid-cols-5 gap-4">
          {analytics.ratingDistribution.map(({ rating, count, percentage }) => (
            <div key={rating} className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-center gap-1 mb-2">
                {[...Array(rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-2xl font-bold text-gray-900">{count}</p>
              <p className="text-sm text-gray-600">{percentage}%</p>
            </div>
          ))}
        </div>
      </div>

      {/* Top Content Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Question Types */}
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Tag className="w-5 h-5" />
            أكثر أنواع الأسئلة شيوعاً
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {analytics.topQuestionTypes.map(({ type, count }) => (
              <div key={type} className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-green-600">{count}</p>
                <p className="text-sm text-gray-700">{type}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Top Subjects */}
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5" />
            أكثر المواضيع شيوعاً
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {analytics.topSubjects.map(({ subject, count }) => (
              <div key={subject} className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-blue-600">{count}</p>
                <p className="text-sm text-gray-700">{subject}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Material Classifications */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Target className="w-5 h-5" />
          التقسيم الموضوعي للمواد
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {analytics.materialClassificationStats.map(({ classification, count }) => (
            <div key={classification} className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">{count}</p>
              <p className="text-sm text-gray-700">{classification}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Activity */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          النشاط الشهري
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {analytics.monthlyStats.map(({ month, count }) => (
            <div key={month} className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-indigo-600">{count}</p>
              <p className="text-sm text-gray-700">{month}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};