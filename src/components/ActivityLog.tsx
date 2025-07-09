import React, { useState, useEffect } from 'react';
import { History, Filter, Calendar, User, FileText, Search, Download, Upload, Eye, Edit, Trash2, LogIn, LogOut, RefreshCw, Clock, Activity, TrendingUp, BarChart3, ChevronDown, ChevronRight, AlertCircle, CheckCircle, Info, Zap } from 'lucide-react';
import { ActivityLog, ActivityLogFilters, ActionType, ResourceType } from '../types/ActivityLog';
import { activityLogService } from '../services/activityLogService';

interface ActivityLogPageProps {
  onBack?: () => void;
}

export const ActivityLogPage: React.FC<ActivityLogPageProps> = ({ onBack }) => {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<ActivityLogFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [selectedActivity, setSelectedActivity] = useState<ActivityLog | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const ITEMS_PER_PAGE = 20;

  useEffect(() => {
    loadActivities();
    loadStats();
  }, [filters, currentPage]);

  const loadActivities = async () => {
    try {
      setLoading(true);
      const data = await activityLogService.getUserActivityLog(
        filters, 
        ITEMS_PER_PAGE, 
        currentPage * ITEMS_PER_PAGE
      );
      
      if (currentPage === 0) {
        setActivities(data);
      } else {
        setActivities(prev => [...prev, ...data]);
      }
      
      setHasMore(data.length === ITEMS_PER_PAGE);
    } catch (error) {
      console.error('Error loading activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await activityLogService.getActivityStats(30);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleFilterChange = (key: keyof ActivityLogFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(0);
  };

  const clearFilters = () => {
    setFilters({});
    setCurrentPage(0);
  };

  const loadMore = () => {
    setCurrentPage(prev => prev + 1);
  };

  const getActionIcon = (actionType: ActionType) => {
    switch (actionType) {
      case ActionType.CREATE: return <FileText className="w-4 h-4 text-green-600" />;
      case ActionType.UPDATE: return <Edit className="w-4 h-4 text-blue-600" />;
      case ActionType.DELETE: return <Trash2 className="w-4 h-4 text-red-600" />;
      case ActionType.VIEW: return <Eye className="w-4 h-4 text-gray-600" />;
      case ActionType.EXPORT: return <Download className="w-4 h-4 text-purple-600" />;
      case ActionType.IMPORT: return <Upload className="w-4 h-4 text-orange-600" />;
      case ActionType.LOGIN: return <LogIn className="w-4 h-4 text-emerald-600" />;
      case ActionType.LOGOUT: return <LogOut className="w-4 h-4 text-red-500" />;
      case ActionType.SEARCH: return <Search className="w-4 h-4 text-indigo-600" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getActionText = (actionType: ActionType) => {
    const actionTexts = {
      [ActionType.CREATE]: 'إنشاء',
      [ActionType.UPDATE]: 'تحديث',
      [ActionType.DELETE]: 'حذف',
      [ActionType.VIEW]: 'عرض',
      [ActionType.EXPORT]: 'تصدير',
      [ActionType.IMPORT]: 'استيراد',
      [ActionType.LOGIN]: 'تسجيل دخول',
      [ActionType.LOGOUT]: 'تسجيل خروج',
      [ActionType.SEARCH]: 'بحث',
      [ActionType.FILTER]: 'فلترة'
    };
    return actionTexts[actionType] || actionType;
  };

  const getResourceText = (resourceType: ResourceType) => {
    const resourceTexts = {
      [ResourceType.TAPE]: 'شريط',
      [ResourceType.USER]: 'مستخدم',
      [ResourceType.SYSTEM]: 'نظام',
      [ResourceType.EXPORT]: 'تصدير',
      [ResourceType.IMPORT]: 'استيراد',
      [ResourceType.SEARCH]: 'بحث'
    };
    return resourceTexts[resourceType] || resourceType;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60);
      return `منذ ${diffInMinutes} دقيقة`;
    } else if (diffInHours < 24) {
      return `منذ ${Math.floor(diffInHours)} ساعة`;
    } else if (diffInHours < 48) {
      return 'أمس';
    } else {
      return date.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const getActivityDescription = (activity: ActivityLog) => {
    const action = getActionText(activity.action_type);
    const resource = getResourceText(activity.resource_type);
    
    if (activity.resource_id) {
      return `${action} ${resource} رقم ${activity.resource_id}`;
    }
    
    if (activity.details?.tape_number) {
      return `${action} ${resource} رقم ${activity.details.tape_number}`;
    }
    
    if (activity.details?.count) {
      return `${action} ${activity.details.count} ${resource}`;
    }
    
    return `${action} ${resource}`;
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between animate-slide-in-right">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 hover-scale"
            >
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          )}
          <div>
            <h2 className="text-2xl font-bold gradient-text flex items-center gap-3">
              <div className="p-2 bg-slate-100 rounded-lg hover-rotate animate-glow">
                <History className="w-6 h-6 text-slate-600 animate-pulse-soft" />
              </div>
              سجل النشاط
            </h2>
            <p className="text-slate-600 animate-fade-in mt-1">تتبع جميع أنشطتك في النظام</p>
          </div>
        </div>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-all duration-200 hover-lift"
        >
          <Filter className="w-4 h-4" />
          الفلاتر
          <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 stagger-animation">
          <div className="glass-effect p-4 rounded-xl border border-slate-200/50 hover-lift">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">إجمالي الأنشطة</p>
                <p className="text-2xl font-bold gradient-text">{stats.totalActivities}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="glass-effect p-4 rounded-xl border border-slate-200/50 hover-lift">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">أكثر العمليات</p>
                <p className="text-lg font-bold text-emerald-600">
                  {Object.entries(stats.actionTypeStats).sort(([,a], [,b]) => b - a)[0]?.[0] || '-'}
                </p>
              </div>
              <div className="p-2 bg-emerald-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </div>

          <div className="glass-effect p-4 rounded-xl border border-slate-200/50 hover-lift">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">أكثر الموارد</p>
                <p className="text-lg font-bold text-purple-600">
                  {getResourceText(Object.entries(stats.resourceTypeStats).sort(([,a], [,b]) => b - a)[0]?.[0] as ResourceType) || '-'}
                </p>
              </div>
              <div className="p-2 bg-purple-100 rounded-lg">
                <BarChart3 className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="glass-effect p-4 rounded-xl border border-slate-200/50 hover-lift">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">آخر نشاط</p>
                <p className="text-sm font-medium text-slate-700">
                  {activities[0] ? formatDate(activities[0].created_at) : '-'}
                </p>
              </div>
              <div className="p-2 bg-orange-100 rounded-lg">
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      {showFilters && (
        <div className="glass-effect p-6 rounded-xl border border-slate-200/50 animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">نوع العملية</label>
              <select
                value={filters.action_type || ''}
                onChange={(e) => handleFilterChange('action_type', e.target.value as ActionType)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">جميع العمليات</option>
                {Object.values(ActionType).map(type => (
                  <option key={type} value={type}>{getActionText(type)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">نوع المورد</label>
              <select
                value={filters.resource_type || ''}
                onChange={(e) => handleFilterChange('resource_type', e.target.value as ResourceType)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">جميع الموارد</option>
                {Object.values(ResourceType).map(type => (
                  <option key={type} value={type}>{getResourceText(type)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">من تاريخ</label>
              <input
                type="date"
                value={filters.date_from || ''}
                onChange={(e) => handleFilterChange('date_from', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">إلى تاريخ</label>
              <input
                type="date"
                value={filters.date_to || ''}
                onChange={(e) => handleFilterChange('date_to', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex justify-between items-center mt-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="البحث في السجل..."
                value={filters.search || ''}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full max-w-md px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
            >
              مسح الفلاتر
            </button>
          </div>
        </div>
      )}

      {/* Activity List */}
      <div className="glass-effect rounded-xl border border-slate-200/50 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5" />
            سجل الأنشطة ({activities.length})
          </h3>
        </div>

        <div className="divide-y divide-slate-200">
          {loading && activities.length === 0 ? (
            <div className="p-8 text-center">
              <RefreshCw className="w-8 h-8 text-slate-400 mx-auto mb-4 animate-spin" />
              <p className="text-slate-600">جاري تحميل السجل...</p>
            </div>
          ) : activities.length === 0 ? (
            <div className="p-8 text-center">
              <History className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600">لا توجد أنشطة مسجلة</p>
            </div>
          ) : (
            activities.map((activity) => (
              <div
                key={activity.id}
                className="p-4 hover:bg-slate-50 transition-colors cursor-pointer"
                onClick={() => setSelectedActivity(activity)}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {getActionIcon(activity.action_type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-slate-900">
                        {getActivityDescription(activity)}
                      </p>
                      <span className="text-xs text-slate-500">
                        {formatDate(activity.created_at)}
                      </span>
                    </div>
                    
                    {activity.details && Object.keys(activity.details).length > 0 && (
                      <div className="text-xs text-slate-600 mt-1">
                        {activity.details.changes && (
                          <span>التغييرات: {activity.details.changes.join(', ')}</span>
                        )}
                        {activity.details.format && (
                          <span>التنسيق: {activity.details.format}</span>
                        )}
                        {activity.details.count && (
                          <span>العدد: {activity.details.count}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {hasMore && (
          <div className="p-4 border-t border-slate-200 text-center">
            <button
              onClick={loadMore}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'جاري التحميل...' : 'تحميل المزيد'}
            </button>
          </div>
        )}
      </div>

      {/* Activity Details Modal */}
      {selectedActivity && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  {getActionIcon(selectedActivity.action_type)}
                  تفاصيل النشاط
                </h3>
                <button
                  onClick={() => setSelectedActivity(null)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">نوع العملية</label>
                  <p className="text-sm text-gray-900">{getActionText(selectedActivity.action_type)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">نوع المورد</label>
                  <p className="text-sm text-gray-900">{getResourceText(selectedActivity.resource_type)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">معرف المورد</label>
                  <p className="text-sm text-gray-900">{selectedActivity.resource_id || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">التاريخ والوقت</label>
                  <p className="text-sm text-gray-900">
                    {new Date(selectedActivity.created_at).toLocaleString('ar-SA')}
                  </p>
                </div>
              </div>

              {selectedActivity.details && Object.keys(selectedActivity.details).length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">التفاصيل</label>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <pre className="text-sm text-gray-800 whitespace-pre-wrap">
                      {JSON.stringify(selectedActivity.details, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {selectedActivity.ip_address && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">عنوان IP</label>
                  <p className="text-sm text-gray-900">{selectedActivity.ip_address}</p>
                </div>
              )}

              {selectedActivity.user_agent && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">معلومات المتصفح</label>
                  <p className="text-sm text-gray-900 break-all">{selectedActivity.user_agent}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};