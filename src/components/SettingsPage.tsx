import React, { useState } from 'react';
import { Settings, User, Bell, Shield, Palette, Database, Download, Upload, RefreshCw, Save, Eye, EyeOff, Mail, Lock, Globe, Moon, Sun, Monitor, Volume2, VolumeX, Smartphone, Laptop, Tablet, HardDrive, Cloud, Wifi, WifiOff, CheckCircle, AlertCircle, Info, Trash2, RotateCcw, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { exportDatabaseSQL, exportUserDataSQL, createSystemBackup } from '../utils/exportUtils';
import { activityLogService } from '../services/activityLogService';

interface SettingsSection {
  id: string;
  title: string;
  icon: React.ComponentType<any>;
  color: string;
  description: string;
}

type SettingsTab = 'profile' | 'notifications' | 'security' | 'appearance' | 'data' | 'system';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [loading, setLoading] = useState(false);

  // Settings state
  const [settings, setSettings] = useState({
    profile: {
      fullName: user?.user_metadata?.full_name || '',
      email: user?.email || '',
      bio: '',
      avatar: '',
      language: 'ar',
      timezone: 'Asia/Riyadh'
    },
    notifications: {
      emailNotifications: true,
      pushNotifications: true,
      newTapeAlerts: true,
      systemUpdates: false,
      weeklyReports: true,
      soundEnabled: true,
      notificationTime: '09:00'
    },
    security: {
      twoFactorEnabled: false,
      sessionTimeout: 30,
      loginAlerts: true,
      passwordLastChanged: '2024-01-15',
      activeSessions: 2
    },
    appearance: {
      theme: 'light' as 'light' | 'dark' | 'system',
      fontSize: 'medium' as 'small' | 'medium' | 'large',
      fontFamily: 'cairo' as 'cairo' | 'amiri' | 'noto' | 'tajawal',
      compactMode: false,
      sidebarCollapsed: false,
      showBreadcrumbs: true,
      cardSpacing: 'comfortable' as 'comfortable' | 'compact',
      animationsEnabled: true,
      reducedMotion: false,
      hoverEffects: true,
      animationSpeed: 1,
      textDirection: 'rtl' as 'rtl' | 'ltr',
      colorScheme: 'emerald' as 'emerald' | 'blue' | 'purple' | 'orange' | 'rose' | 'teal' | 'indigo' | 'amber',
      highContrast: false,
      focusIndicators: true,
      screenReaderSupport: false
    },
    data: {
      autoBackup: true,
      backupFrequency: 'daily' as 'daily' | 'weekly' | 'monthly',
      backupLocation: 'local' as 'local' | 'cloud',
      backupRetention: 30,
      autoCleanup: true,
      exportFormat: 'excel' as 'excel' | 'pdf' | 'json',
      dataRetention: 365,
      cacheSize: '250MB',
      lastBackup: '2024-01-20',
      encryptBackups: true,
      includePersonalData: true,
      compressBackups: true
    },
    system: {
      autoUpdates: true,
      debugMode: false,
      performanceMode: false,
      offlineMode: false,
      syncEnabled: true,
      maxConcurrentUploads: 3
    }
  });

  const sections: SettingsSection[] = [
    {
      id: 'profile',
      title: 'الملف الشخصي',
      icon: User,
      color: 'text-blue-600 bg-blue-100',
      description: 'إدارة معلوماتك الشخصية والحساب'
    },
    {
      id: 'notifications',
      title: 'الإشعارات',
      icon: Bell,
      color: 'text-amber-600 bg-amber-100',
      description: 'تخصيص إعدادات الإشعارات والتنبيهات'
    },
    {
      id: 'security',
      title: 'الأمان والخصوصية',
      icon: Shield,
      color: 'text-red-600 bg-red-100',
      description: 'حماية حسابك وإعدادات الأمان'
    },
    {
      id: 'appearance',
      title: 'المظهر والعرض',
      icon: Palette,
      color: 'text-purple-600 bg-purple-100',
      description: 'تخصيص شكل ومظهر التطبيق'
    },
    {
      id: 'data',
      title: 'البيانات والنسخ الاحتياطي',
      icon: Database,
      color: 'text-green-600 bg-green-100',
      description: 'إدارة البيانات والنسخ الاحتياطية'
    },
    {
      id: 'system',
      title: 'إعدادات النظام',
      icon: Settings,
      color: 'text-gray-600 bg-gray-100',
      description: 'إعدادات النظام والأداء'
    }
  ];

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSave = async (section: string) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      showNotification(`تم حفظ إعدادات ${sections.find(s => s.id === section)?.title} بنجاح`);
    } catch (error) {
      showNotification('حدث خطأ في حفظ الإعدادات', 'error');
    } finally {
      setLoading(false);
    }
  };

  const renderProfileSettings = () => (
    <div className="space-y-6">
      <div className="glass-effect p-6 rounded-xl border border-slate-200/50 hover-lift">
        <h3 className="text-lg font-semibold gradient-text mb-4 flex items-center gap-2">
          <User className="w-5 h-5 animate-pulse-soft" />
          المعلومات الأساسية
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">الاسم الكامل</label>
            <input
              type="text"
              value={settings.profile.fullName}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                profile: { ...prev.profile, fullName: e.target.value }
              }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 hover-glow"
              placeholder="أدخل اسمك الكامل"
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">البريد الإلكتروني</label>
            <input
              type="email"
              value={settings.profile.email}
              disabled
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-500 cursor-not-allowed"
            />
          </div>
          
          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-medium text-slate-700">نبذة شخصية</label>
            <textarea
              value={settings.profile.bio}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                profile: { ...prev.profile, bio: e.target.value }
              }))}
              rows={3}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 hover-glow resize-none"
              placeholder="اكتب نبذة مختصرة عنك..."
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">اللغة</label>
            <select
              value={settings.profile.language}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                profile: { ...prev.profile, language: e.target.value }
              }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 hover-glow"
            >
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">المنطقة الزمنية</label>
            <select
              value={settings.profile.timezone}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                profile: { ...prev.profile, timezone: e.target.value }
              }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 hover-glow"
            >
              <option value="Asia/Riyadh">الرياض (GMT+3)</option>
              <option value="Asia/Dubai">دبي (GMT+4)</option>
              <option value="Africa/Cairo">القاهرة (GMT+2)</option>
            </select>
          </div>
        </div>
        
        <div className="flex justify-end mt-6">
          <button
            onClick={() => handleSave('profile')}
            disabled={loading}
            className="px-6 py-2 bg-blue-gradient text-white rounded-lg hover:shadow-blue transition-all duration-300 hover-lift flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <div className="glass-effect p-6 rounded-xl border border-slate-200/50 hover-lift">
        <h3 className="text-lg font-semibold gradient-text mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5 animate-pulse-soft" />
          إعدادات الإشعارات
        </h3>
        
        <div className="space-y-4">
          {[
            { key: 'emailNotifications', label: 'إشعارات البريد الإلكتروني', desc: 'تلقي الإشعارات عبر البريد الإلكتروني' },
            { key: 'pushNotifications', label: 'الإشعارات الفورية', desc: 'إشعارات فورية في المتصفح' },
            { key: 'newTapeAlerts', label: 'تنبيهات الأشرطة الجديدة', desc: 'إشعار عند إضافة أشرطة جديدة' },
            { key: 'systemUpdates', label: 'تحديثات النظام', desc: 'إشعارات حول تحديثات التطبيق' },
            { key: 'weeklyReports', label: 'التقارير الأسبوعية', desc: 'تقرير أسبوعي عن النشاط' },
            { key: 'soundEnabled', label: 'الأصوات', desc: 'تشغيل الأصوات مع الإشعارات' }
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-amber-50 rounded-lg border border-slate-200 hover-lift transition-all duration-300">
              <div className="flex-1">
                <h4 className="font-medium text-slate-900">{label}</h4>
                <p className="text-sm text-slate-600">{desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications[key as keyof typeof settings.notifications] as boolean}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, [key]: e.target.checked }
                  }))}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
              </label>
            </div>
          ))}
        </div>
        
        <div className="flex justify-end mt-6">
          <button
            onClick={() => handleSave('notifications')}
            disabled={loading}
            className="px-6 py-2 bg-amber-gradient text-white rounded-lg hover:shadow-orange transition-all duration-300 hover-lift flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="space-y-6">
      <div className="glass-effect p-6 rounded-xl border border-slate-200/50 hover-lift">
        <h3 className="text-lg font-semibold gradient-text mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 animate-pulse-soft" />
          الأمان والحماية
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border border-red-200">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-red-900">المصادقة الثنائية</h4>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.security.twoFactorEnabled}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      security: { ...prev.security, twoFactorEnabled: e.target.checked }
                    }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                </label>
              </div>
              <p className="text-sm text-red-800">طبقة حماية إضافية لحسابك</p>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">مهلة انتهاء الجلسة (دقيقة)</label>
              <select
                value={settings.security.sessionTimeout}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  security: { ...prev.security, sessionTimeout: parseInt(e.target.value) }
                }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-300 hover-glow"
              >
                <option value={15}>15 دقيقة</option>
                <option value={30}>30 دقيقة</option>
                <option value={60}>ساعة واحدة</option>
                <option value={120}>ساعتان</option>
              </select>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">معلومات الأمان</h4>
              <div className="space-y-2 text-sm text-blue-800">
                <div className="flex justify-between">
                  <span>آخر تغيير لكلمة المرور:</span>
                  <span>{settings.security.passwordLastChanged}</span>
                </div>
                <div className="flex justify-between">
                  <span>الجلسات النشطة:</span>
                  <span>{settings.security.activeSessions}</span>
                </div>
              </div>
            </div>
            
            <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-300 hover-lift flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" />
              تغيير كلمة المرور
            </button>
          </div>
        </div>
        
        <div className="flex justify-end mt-6">
          <button
            onClick={() => handleSave('security')}
            disabled={loading}
            className="px-6 py-2 bg-red-gradient text-white rounded-lg hover:shadow-orange transition-all duration-300 hover-lift flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderAppearanceSettings = () => (
    <div className="space-y-6">
      <div className="glass-effect p-6 rounded-xl border border-slate-200/50 hover-lift">
        <h3 className="text-lg font-semibold gradient-text mb-4 flex items-center gap-2">
          <Palette className="w-5 h-5 animate-pulse-soft" />
          المظهر والعرض
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">المظهر</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'light', label: 'فاتح', icon: Sun },
                  { value: 'dark', label: 'داكن', icon: Moon },
                  { value: 'system', label: 'النظام', icon: Monitor }
                ].map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    onClick={() => setSettings(prev => ({
                      ...prev,
                      appearance: { ...prev.appearance, theme: value as any }
                    }))}
                    className={`p-3 rounded-lg border-2 transition-all duration-300 hover-lift flex flex-col items-center gap-2 ${
                      settings.appearance.theme === value
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-slate-200 hover:border-purple-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">حجم الخط</label>
              <select
                value={settings.appearance.fontSize}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  appearance: { ...prev.appearance, fontSize: e.target.value as any }
                }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover-glow"
              >
                <option value="small">صغير</option>
                <option value="medium">متوسط</option>
                <option value="large">كبير</option>
              </select>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">نظام الألوان</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'emerald', label: 'أخضر زمردي', color: 'bg-emerald-500' },
                  { value: 'blue', label: 'أزرق', color: 'bg-blue-500' },
                  { value: 'purple', label: 'بنفسجي', color: 'bg-purple-500' },
                  { value: 'orange', label: 'برتقالي', color: 'bg-orange-500' }
                ].map(({ value, label, color }) => (
                  <button
                    key={value}
                    onClick={() => setSettings(prev => ({
                      ...prev,
                      appearance: { ...prev.appearance, colorScheme: value as any }
                    }))}
                    className={`p-3 rounded-lg border-2 transition-all duration-300 hover-lift flex items-center gap-3 ${
                      settings.appearance.colorScheme === value
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-slate-200 hover:border-purple-300'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full ${color}`}></div>
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </div>
            
            {[
              { key: 'compactMode', label: 'الوضع المضغوط', desc: 'عرض أكثر كثافة للمحتوى' },
              { key: 'animationsEnabled', label: 'الحركات والانتقالات', desc: 'تفعيل الحركات المرئية' },
              { key: 'rightToLeft', label: 'الكتابة من اليمين لليسار', desc: 'اتجاه النص والواجهة' }
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-purple-50 rounded-lg border border-slate-200">
                <div>
                  <h4 className="font-medium text-slate-900">{label}</h4>
                  <p className="text-sm text-slate-600">{desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.appearance[key as keyof typeof settings.appearance] as boolean}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      appearance: { ...prev.appearance, [key]: e.target.checked }
                    }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>
            ))}
          </div>
        </div>
        
        <div className="flex justify-end mt-6">
          <button
            onClick={() => handleSave('appearance')}
            disabled={loading}
            className="px-6 py-2 bg-purple-gradient text-white rounded-lg hover:shadow-purple transition-all duration-300 hover-lift flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderDataSettings = () => (
    <div className="space-y-6">
      {/* Backup Status Card */}
      <div className="glass-effect p-6 rounded-xl border border-emerald-200/50 hover-lift card-interactive dashboard-card animate-fade-in-up bg-gradient-to-r from-emerald-50/50 to-green-50/30">
        <h3 className="text-lg font-semibold gradient-text mb-4 flex items-center gap-2">
          <Database className="w-5 h-5 animate-pulse-soft" />
          حالة النسخ الاحتياطي
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-white/60 rounded-lg border border-emerald-200">
            <div className="w-12 h-12 mx-auto mb-2 bg-emerald-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <p className="text-sm text-emerald-700 font-medium">آخر نسخة احتياطية</p>
            <p className="text-xs text-emerald-600">{settings.data.lastBackup}</p>
          </div>
          
          <div className="text-center p-4 bg-white/60 rounded-lg border border-blue-200">
            <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
              <HardDrive className="w-6 h-6 text-blue-600" />
            </div>
            <p className="text-sm text-blue-700 font-medium">حجم البيانات</p>
            <p className="text-xs text-blue-600">{settings.data.cacheSize}</p>
          </div>
          
          <div className="text-center p-4 bg-white/60 rounded-lg border border-purple-200">
            <div className="w-12 h-12 mx-auto mb-2 bg-purple-100 rounded-full flex items-center justify-center">
              <Cloud className="w-6 h-6 text-purple-600" />
            </div>
            <p className="text-sm text-purple-700 font-medium">التكرار</p>
            <p className="text-xs text-purple-600">
              {settings.data.backupFrequency === 'daily' ? 'يومياً' : 
               settings.data.backupFrequency === 'weekly' ? 'أسبوعياً' : 'شهرياً'}
            </p>
          </div>
        </div>

        {/* Auto Backup Toggle */}
        <div className="flex items-center justify-between p-4 bg-white/60 rounded-lg border border-slate-200 mb-4">
          <div>
            <h4 className="font-medium text-slate-900">النسخ الاحتياطي التلقائي</h4>
            <p className="text-sm text-slate-600">إنشاء نسخ احتياطية تلقائية للبيانات</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.data.autoBackup}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                data: { ...prev.data, autoBackup: e.target.checked }
              }))}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
          </label>
        </div>
      </div>

      {/* Backup Configuration */}
      <div className="glass-effect p-6 rounded-xl border border-slate-200/50 hover-lift card-interactive dashboard-card animate-fade-in-up">
        <h3 className="text-lg font-semibold gradient-text mb-6 flex items-center gap-2 animate-slide-in-right">
          <Settings className="w-5 h-5 animate-pulse-soft text-blue-500" />
          إعدادات النسخ الاحتياطي
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">تكرار النسخ الاحتياطي</label>
              <select
                value={settings.data.backupFrequency}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  data: { ...prev.data, backupFrequency: e.target.value as any }
                }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 hover-glow"
              >
                <option value="daily">يومياً</option>
                <option value="weekly">أسبوعياً</option>
                <option value="monthly">شهرياً</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">موقع النسخ الاحتياطي</label>
              <select
                value={settings.data.backupLocation}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  data: { ...prev.data, backupLocation: e.target.value as any }
                }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 hover-glow"
              >
                <option value="local">محلي (تحميل مباشر)</option>
                <option value="cloud">سحابي (قريباً)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">مدة الاحتفاظ (أيام)</label>
              <input
                type="number"
                min="1"
                max="365"
                value={settings.data.backupRetention}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  data: { ...prev.data, backupRetention: parseInt(e.target.value) || 30 }
                }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 hover-glow"
              />
            </div>
          </div>
          
          <div className="space-y-4">
            {[
              { key: 'encryptBackups', label: 'تشفير النسخ الاحتياطية', desc: 'حماية إضافية للبيانات المصدرة' },
              { key: 'includePersonalData', label: 'تضمين البيانات الشخصية', desc: 'المفضلة والمجموعات الخاصة' },
              { key: 'compressBackups', label: 'ضغط النسخ الاحتياطية', desc: 'تقليل حجم الملفات المصدرة' },
              { key: 'autoCleanup', label: 'التنظيف التلقائي', desc: 'حذف النسخ القديمة تلقائياً' }
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-green-50 rounded-lg border border-slate-200">
                <div>
                  <h4 className="font-medium text-slate-900">{label}</h4>
                  <p className="text-sm text-slate-600">{desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.data[key as keyof typeof settings.data] as boolean}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      data: { ...prev.data, [key]: e.target.checked }
                    }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Export and Backup Actions */}
      <div className="glass-effect p-6 rounded-xl border border-slate-200/50 hover-lift card-interactive dashboard-card animate-fade-in-up">
        <h3 className="text-lg font-semibold gradient-text mb-6 flex items-center gap-2 animate-slide-in-right">
          <Download className="w-5 h-5 animate-pulse-soft text-purple-500" />
          تصدير ونسخ احتياطي
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* SQL Database Export */}
          <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200 hover-lift transition-all duration-300">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Database className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-blue-900">نسخة احتياطية SQL</h4>
                <p className="text-xs text-blue-700">قاعدة البيانات الكاملة</p>
              </div>
            </div>
            <p className="text-sm text-blue-800 mb-4">تصدير جميع البيانات بصيغة SQL للاستيراد في قواعد بيانات أخرى</p>
            <button
              onClick={async () => {
                try {
                  setLoading(true);
                  const result = await exportDatabaseSQL();
                  showNotification(result.message);
                } catch (error) {
                  showNotification(error instanceof Error ? error.message : 'حدث خطأ في التصدير', 'error');
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-300 hover-lift flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {loading ? 'جاري التصدير...' : 'تصدير SQL'}
            </button>
          </div>

          {/* User Data Export */}
          <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200 hover-lift transition-all duration-300">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <User className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold text-green-900">بياناتي الشخصية</h4>
                <p className="text-xs text-green-700">المفضلة والمجموعات</p>
              </div>
            </div>
            <p className="text-sm text-green-800 mb-4">تصدير بياناتك الشخصية فقط (المفضلة والمجموعات) بصيغة JSON</p>
            <button
              onClick={async () => {
                try {
                  setLoading(true);
                  const result = await exportUserDataSQL();
                  showNotification(result.message);
                } catch (error) {
                  showNotification(error instanceof Error ? error.message : 'حدث خطأ في التصدير', 'error');
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-300 hover-lift flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {loading ? 'جاري التصدير...' : 'تصدير بياناتي'}
            </button>
          </div>

          {/* Complete System Backup */}
          <div className="p-4 bg-gradient-to-br from-purple-50 to-violet-50 rounded-lg border border-purple-200 hover-lift transition-all duration-300">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <HardDrive className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h4 className="font-semibold text-purple-900">نسخة احتياطية كاملة</h4>
                <p className="text-xs text-purple-700">النظام بالكامل</p>
              </div>
            </div>
            <p className="text-sm text-purple-800 mb-4">إنشاء نسخة احتياطية شاملة تتضمن جميع البيانات والإعدادات</p>
            <button
              onClick={async () => {
                try {
                  setLoading(true);
                  const result = await createSystemBackup();
                  showNotification(result.message);
                } catch (error) {
                  showNotification(error instanceof Error ? error.message : 'حدث خطأ في إنشاء النسخة الاحتياطية', 'error');
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all duration-300 hover-lift flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <HardDrive className="w-4 h-4" />
              {loading ? 'جاري الإنشاء...' : 'نسخة كاملة'}
            </button>
          </div>
        </div>
      </div>

      {/* Data Management Tools */}
      <div className="glass-effect p-6 rounded-xl border border-slate-200/50 hover-lift card-interactive dashboard-card animate-fade-in-up">
        <h3 className="text-lg font-semibold gradient-text mb-6 flex items-center gap-2 animate-slide-in-right">
          <Trash2 className="w-5 h-5 animate-pulse-soft text-orange-500" />
          أدوات إدارة البيانات
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">تنسيق التصدير الافتراضي</label>
              <select
                value={settings.data.exportFormat}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  data: { ...prev.data, exportFormat: e.target.value as any }
                }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 hover-glow"
              >
                <option value="excel">Excel (.xlsx)</option>
                <option value="pdf">PDF (.pdf)</option>
                <option value="json">JSON (.json)</option>
                <option value="sql">SQL (.sql)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">مدة الاحتفاظ بالبيانات (أيام)</label>
              <input
                type="number"
                min="30"
                max="3650"
                value={settings.data.dataRetention}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  data: { ...prev.data, dataRetention: parseInt(e.target.value) || 365 }
                }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 hover-glow"
              />
              <p className="text-xs text-slate-500">الحد الأدنى 30 يوم، الحد الأقصى 10 سنوات</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <button
              onClick={async () => {
                try {
                  setLoading(true);
                  const deletedCount = await activityLogService.cleanOldActivities(90);
                  showNotification(`تم حذف ${deletedCount} سجل نشاط قديم`);
                } catch (error) {
                  showNotification('حدث خطأ في تنظيف سجل النشاط', 'error');
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all duration-300 hover-lift flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className="w-4 h-4" />
              {loading ? 'جاري التنظيف...' : 'تنظيف سجل النشاط'}
            </button>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">تكرار النسخ الاحتياطي</label>
              <select
                value={settings.data.backupFrequency}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  data: { ...prev.data, backupFrequency: e.target.value as any }
                }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 hover-glow"
              >
                <option value="daily">يومياً</option>
                <option value="weekly">أسبوعياً</option>
                <option value="monthly">شهرياً</option>
              </select>
            </div>
            
            <button
              onClick={() => {
                if (confirm('هل أنت متأكد من مسح جميع البيانات المؤقتة؟ هذا الإجراء لا يمكن التراجع عنه.')) {
                  // Clear cache logic here
                  showNotification('تم مسح البيانات المؤقتة بنجاح');
                }
              }}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-300 hover-lift flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              مسح البيانات المؤقتة
            </button>
            
            <div className="p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <h4 className="font-medium text-amber-800 text-sm">تحذير</h4>
              </div>
              <p className="text-xs text-amber-700">
                عمليات حذف البيانات لا يمكن التراجع عنها. تأكد من إنشاء نسخة احتياطية قبل المتابعة.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={() => handleSave('data')}
          disabled={loading}
          className="px-6 py-2 bg-green-gradient text-white rounded-lg hover:shadow-emerald transition-all duration-300 hover-lift flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </button>
      </div>
    </div>
  );

  const renderSystemSettings = () => (
    <div className="space-y-6">
      <div className="glass-effect p-6 rounded-xl border border-slate-200/50 hover-lift">
        <h3 className="text-lg font-semibold gradient-text mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 animate-pulse-soft" />
          إعدادات النظام
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            {[
              { key: 'autoUpdates', label: 'التحديثات التلقائية', desc: 'تحديث التطبيق تلقائياً' },
              { key: 'debugMode', label: 'وضع التطوير', desc: 'عرض معلومات إضافية للمطورين' },
              { key: 'performanceMode', label: 'وضع الأداء العالي', desc: 'تحسين الأداء على حساب المظهر' },
              { key: 'offlineMode', label: 'الوضع غير المتصل', desc: 'العمل بدون اتصال بالإنترنت' },
              { key: 'syncEnabled', label: 'المزامنة', desc: 'مزامنة البيانات عبر الأجهزة' }
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-gray-50 rounded-lg border border-slate-200">
                <div>
                  <h4 className="font-medium text-slate-900">{label}</h4>
                  <p className="text-sm text-slate-600">{desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.system[key as keyof typeof settings.system] as boolean}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      system: { ...prev.system, [key]: e.target.checked }
                    }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gray-600"></div>
                </label>
              </div>
            ))}
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">الحد الأقصى للرفع المتزامن</label>
              <select
                value={settings.system.maxConcurrentUploads}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  system: { ...prev.system, maxConcurrentUploads: parseInt(e.target.value) }
                }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-300 hover-glow"
              >
                <option value={1}>1 ملف</option>
                <option value={3}>3 ملفات</option>
                <option value={5}>5 ملفات</option>
                <option value={10}>10 ملفات</option>
              </select>
            </div>
            
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">معلومات النظام</h4>
              <div className="space-y-1 text-sm text-blue-800">
                <div className="flex justify-between">
                  <span>إصدار التطبيق:</span>
                  <span>v2.1.0</span>
                </div>
                <div className="flex justify-between">
                  <span>آخر تحديث:</span>
                  <span>2024-01-20</span>
                </div>
                <div className="flex justify-between">
                  <span>حالة الاتصال:</span>
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    متصل
                  </span>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-300 hover-lift flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4" />
                فحص التحديثات
              </button>
              
              <button className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all duration-300 hover-lift flex items-center justify-center gap-2">
                <RotateCcw className="w-4 h-4" />
                إعادة تعيين الإعدادات
              </button>
            </div>
          </div>
        </div>
        
        <div className="flex justify-end mt-6">
          <button
            onClick={() => handleSave('system')}
            disabled={loading}
            className="px-6 py-2 bg-gray-gradient text-white rounded-lg hover:shadow-gray transition-all duration-300 hover-lift flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderCurrentSection = () => {
    switch (activeTab) {
      case 'profile':
        return renderProfileSettings();
      case 'notifications':
        return renderNotificationSettings();
      case 'security':
        return renderSecuritySettings();
      case 'appearance':
        return renderAppearanceSettings();
      case 'data':
        return renderDataSettings();
      case 'system':
        return renderSystemSettings();
      default:
        return renderProfileSettings();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-16 right-4 z-[10000] p-4 rounded-lg shadow-lg notification-enter hover-lift ${
          notification.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-emerald' : 
          notification.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200 shadow-orange' :
          'bg-blue-50 text-blue-700 border border-blue-200 shadow-blue'
        }`}>
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <CheckCircle className="w-5 h-5 animate-bounce-in" />
            ) : notification.type === 'error' ? (
              <AlertCircle className="w-5 h-5 animate-wiggle" />
            ) : (
              <Info className="w-5 h-5 animate-pulse-soft" />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between animate-slide-in-right">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={() => window.history.back()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 hover-scale"
              title="العودة"
            >
              <ArrowRight className="w-5 h-5 text-slate-600" />
            </button>
            <h2 className="text-2xl font-bold gradient-text flex items-center gap-3">
            <div className="p-2 bg-emerald-100 rounded-lg hover-rotate animate-glow">
              <Settings className="w-6 h-6 text-emerald-600 animate-pulse-soft" />
            </div>
            الإعدادات
          </h2>
          </div>
          <p className="text-slate-600 animate-fade-in mt-1">تخصيص تفضيلاتك وإعدادات التطبيق</p>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar */}
        <div className="w-80 flex-shrink-0 animate-slide-in-left">
          <nav className="space-y-2 stagger-animation">
            {sections.map((section) => {
              const Icon = section.icon;
              const isActive = activeTab === section.id;
              
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveTab(section.id as SettingsTab)}
                  className={`sidebar-item w-full flex items-center gap-4 px-4 py-4 rounded-xl transition-all duration-300 hover-lift text-right ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 active animate-glow shadow-emerald'
                      : 'text-slate-700 hover:bg-white/70 hover-glow glass-effect'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${section.color} ${isActive ? 'animate-pulse-soft' : ''}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{section.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{section.description}</p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 animate-fade-in-up">
          {renderCurrentSection()}
        </div>
      </div>
    </div>
  );
};