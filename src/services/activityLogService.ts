import { supabase, handleSupabaseError } from '../lib/supabase';
import { ActivityLog, ActivityLogCreate, ActivityLogFilters, ActionType, ResourceType } from '../types/ActivityLog';

export const activityLogService = {
  // إضافة نشاط جديد
  async logActivity(activity: ActivityLogCreate): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // الحصول على معلومات إضافية
      const userAgent = navigator.userAgent;
      const ipAddress = await this.getClientIP();

      const { error } = await supabase
        .from('activity_log')
        .insert({
          user_id: user.id,
          action_type: activity.action_type,
          resource_type: activity.resource_type,
          resource_id: activity.resource_id,
          details: activity.details || {},
          ip_address: ipAddress,
          user_agent: userAgent
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error logging activity:', error);
      // لا نرمي الخطأ هنا لأن تسجيل النشاط لا يجب أن يوقف العملية الأساسية
    }
  },

  // الحصول على سجل النشاط للمستخدم الحالي
  async getUserActivityLog(filters?: ActivityLogFilters, limit: number = 50, offset: number = 0): Promise<ActivityLog[]> {
    try {
      let query = supabase
        .from('activity_log')
        .select('*')
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      // تطبيق الفلاتر
      if (filters?.action_type) {
        query = query.eq('action_type', filters.action_type);
      }

      if (filters?.resource_type) {
        query = query.eq('resource_type', filters.resource_type);
      }

      if (filters?.date_from) {
        query = query.gte('created_at', filters.date_from);
      }

      if (filters?.date_to) {
        query = query.lte('created_at', filters.date_to);
      }

      if (filters?.search) {
        query = query.or(`resource_id.ilike.%${filters.search}%,details->>tape_number.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    } catch (error) {
      handleSupabaseError(error);
      return [];
    }
  },

  // الحصول على إحصائيات النشاط
  async getActivityStats(days: number = 30): Promise<{
    totalActivities: number;
    actionTypeStats: Record<string, number>;
    resourceTypeStats: Record<string, number>;
    dailyStats: Array<{ date: string; count: number }>;
  }> {
    try {
      const fromDate = new Date();
      fromDate.setDate(fromDate.getDate() - days);

      const { data, error } = await supabase
        .from('activity_log')
        .select('action_type, resource_type, created_at')
        .gte('created_at', fromDate.toISOString());

      if (error) throw error;

      const activities = data || [];
      
      // إحصائيات أنواع العمليات
      const actionTypeStats = activities.reduce((acc, activity) => {
        acc[activity.action_type] = (acc[activity.action_type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // إحصائيات أنواع الموارد
      const resourceTypeStats = activities.reduce((acc, activity) => {
        acc[activity.resource_type] = (acc[activity.resource_type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // إحصائيات يومية
      const dailyStats = activities.reduce((acc, activity) => {
        const date = new Date(activity.created_at).toISOString().split('T')[0];
        const existing = acc.find(item => item.date === date);
        if (existing) {
          existing.count++;
        } else {
          acc.push({ date, count: 1 });
        }
        return acc;
      }, [] as Array<{ date: string; count: number }>);

      return {
        totalActivities: activities.length,
        actionTypeStats,
        resourceTypeStats,
        dailyStats: dailyStats.sort((a, b) => a.date.localeCompare(b.date))
      };
    } catch (error) {
      handleSupabaseError(error);
      return {
        totalActivities: 0,
        actionTypeStats: {},
        resourceTypeStats: {},
        dailyStats: []
      };
    }
  },

  // مسح سجل النشاط القديم (أكثر من عدد معين من الأيام)
  async cleanOldActivities(days: number = 90): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const { data, error } = await supabase
        .from('activity_log')
        .delete()
        .lt('created_at', cutoffDate.toISOString())
        .select('id');

      if (error) throw error;
      return data?.length || 0;
    } catch (error) {
      handleSupabaseError(error);
      return 0;
    }
  },

  // الحصول على عنوان IP للعميل
  async getClientIP(): Promise<string | undefined> {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch (error) {
      console.error('Error getting client IP:', error);
      return undefined;
    }
  }
};

// دوال مساعدة لتسجيل أنواع مختلفة من الأنشطة
export const logTapeActivity = {
  create: (tapeNumber: string, details?: Record<string, any>) => 
    activityLogService.logActivity({
      action_type: ActionType.CREATE,
      resource_type: ResourceType.TAPE,
      resource_id: tapeNumber,
      details: { tape_number: tapeNumber, ...details }
    }),

  update: (tapeNumber: string, changes: string[], details?: Record<string, any>) => 
    activityLogService.logActivity({
      action_type: ActionType.UPDATE,
      resource_type: ResourceType.TAPE,
      resource_id: tapeNumber,
      details: { tape_number: tapeNumber, changes, ...details }
    }),

  delete: (tapeNumber: string, details?: Record<string, any>) => 
    activityLogService.logActivity({
      action_type: ActionType.DELETE,
      resource_type: ResourceType.TAPE,
      resource_id: tapeNumber,
      details: { tape_number: tapeNumber, ...details }
    }),

  view: (tapeNumber: string, details?: Record<string, any>) => 
    activityLogService.logActivity({
      action_type: ActionType.VIEW,
      resource_type: ResourceType.TAPE,
      resource_id: tapeNumber,
      details: { tape_number: tapeNumber, ...details }
    })
};

export const logSystemActivity = {
  export: (format: string, count: number, filters?: any) => 
    activityLogService.logActivity({
      action_type: ActionType.EXPORT,
      resource_type: ResourceType.EXPORT,
      details: { format, count, filters }
    }),

  import: (count: number, source: string, details?: Record<string, any>) => 
    activityLogService.logActivity({
      action_type: ActionType.IMPORT,
      resource_type: ResourceType.IMPORT,
      details: { count, source, ...details }
    }),

  search: (query: string, filters: any, resultCount: number) => 
    activityLogService.logActivity({
      action_type: ActionType.SEARCH,
      resource_type: ResourceType.SEARCH,
      details: { query, filters, result_count: resultCount }
    }),

  login: () => 
    activityLogService.logActivity({
      action_type: ActionType.LOGIN,
      resource_type: ResourceType.USER
    }),

  logout: () => 
    activityLogService.logActivity({
      action_type: ActionType.LOGOUT,
      resource_type: ResourceType.USER
    })
};