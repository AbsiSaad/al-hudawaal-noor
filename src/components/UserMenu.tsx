import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Settings, Shield, ChevronDown, Mail, Calendar, UserCheck, Crown, Activity, Bell, HelpCircle, Bookmark, History, Palette, Globe } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface UserMenuProps {
  onNavigate?: (view: string) => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({ onNavigate }) => {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const viewportWidth = window.innerWidth;
      const dropdownHeight = 600; // Approximate dropdown height
      const dropdownWidth = 360; // Dropdown width
      
      // Check if dropdown should appear above the button
      const shouldShowAbove = rect.bottom + dropdownHeight > viewportHeight - 20;
      
      // Check if dropdown should appear to the left
      const shouldShowLeft = rect.right - dropdownWidth < 20;
      
      setDropdownPosition({
        top: shouldShowAbove 
          ? rect.top + window.scrollY - dropdownHeight - 8
          : rect.bottom + window.scrollY + 8,
        left: shouldShowLeft 
          ? rect.left + window.scrollX + 8
          : rect.right + window.scrollX - dropdownWidth - 8
      });
    }
  }, [isOpen]);

  const handleSignOut = async () => {
    await signOut();
    setIsOpen(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getUserDisplayName = () => {
    return user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'مستخدم';
  };

  const getUserInitials = () => {
    const name = getUserDisplayName();
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleProfileClick = () => {
    setIsOpen(false);
    showNotification('سيتم إضافة صفحة الملف الشخصي قريباً', 'info');
  };

  const handleSettingsClick = () => {
    setIsOpen(false);
    if (onNavigate) {
      onNavigate('settings');
    }
    showNotification('تم الانتقال إلى الإعدادات', 'success');
  };

  const handleNotificationsClick = () => {
    setIsOpen(false);
    showNotification('سيتم إضافة نظام الإشعارات قريباً', 'info');
  };

  const handleBookmarksClick = () => {
    setIsOpen(false);
    if (onNavigate) {
      onNavigate('favorites');
    }
    showNotification('تم الانتقال إلى المفضلة', 'success');
  };

  const handleHistoryClick = () => {
    setIsOpen(false);
    if (onNavigate) {
      onNavigate('activity');
    }
    showNotification('تم الانتقال إلى سجل النشاط', 'success');
  };

  const handleSecurityClick = () => {
    setIsOpen(false);
    showNotification('سيتم إضافة إعدادات الأمان قريباً', 'info');
  };

  const handleAppearanceClick = () => {
    setIsOpen(false);
    showNotification('سيتم إضافة إعدادات المظهر قريباً', 'info');
  };

  const handleHelpClick = () => {
    setIsOpen(false);
    showNotification('سيتم إضافة نظام المساعدة قريباً', 'info');
  };

  const handleThemeToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    showNotification(`تم التبديل إلى المظهر ${newTheme === 'light' ? 'الفاتح' : 'الداكن'}`, 'success');
    // Here you would implement actual theme switching logic
  };

  const handleLanguageToggle = () => {
    const newLanguage = language === 'ar' ? 'en' : 'ar';
    setLanguage(newLanguage);
    showNotification(`Language switched to ${newLanguage === 'ar' ? 'Arabic' : 'English'}`, 'success');
    // Here you would implement actual language switching logic
  };

  const menuItems = [
    {
      icon: User,
      label: 'الملف الشخصي',
      description: 'إدارة معلوماتك الشخصية',
      color: 'blue',
      action: handleProfileClick
    },
    {
      icon: Settings,
      label: 'الإعدادات',
      description: 'تخصيص تفضيلاتك',
      color: 'purple',
      action: handleSettingsClick
    },
    {
      icon: Bell,
      label: 'الإشعارات',
      description: 'إدارة التنبيهات',
      color: 'amber',
      action: handleNotificationsClick
    },
    {
      icon: Bookmark,
      label: 'المفضلة',
      description: 'الأشرطة المحفوظة',
      color: 'emerald',
      action: handleBookmarksClick
    },
    {
      icon: History,
      label: 'السجل',
      description: 'نشاطك الأخير',
      color: 'slate',
      action: handleHistoryClick
    },
    {
      icon: Shield,
      label: 'الأمان والخصوصية',
      description: 'حماية حسابك',
      color: 'red',
      action: handleSecurityClick
    },
    {
      icon: Palette,
      label: 'المظهر',
      description: 'تخصيص الواجهة',
      color: 'pink',
      action: handleAppearanceClick
    },
    {
      icon: HelpCircle,
      label: 'المساعدة والدعم',
      description: 'الحصول على المساعدة',
      color: 'indigo',
      action: handleHelpClick
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600 group-hover:bg-blue-200',
      purple: 'bg-purple-100 text-purple-600 group-hover:bg-purple-200',
      amber: 'bg-amber-100 text-amber-600 group-hover:bg-amber-200',
      emerald: 'bg-emerald-100 text-emerald-600 group-hover:bg-emerald-200',
      slate: 'bg-slate-100 text-slate-600 group-hover:bg-slate-200',
      red: 'bg-red-100 text-red-600 group-hover:bg-red-200',
      pink: 'bg-pink-100 text-pink-600 group-hover:bg-pink-200',
      indigo: 'bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const getHoverClasses = (color: string) => {
    const colors = {
      blue: 'hover:from-blue-50 hover:to-blue-100',
      purple: 'hover:from-purple-50 hover:to-purple-100',
      amber: 'hover:from-amber-50 hover:to-amber-100',
      emerald: 'hover:from-emerald-50 hover:to-emerald-100',
      slate: 'hover:from-slate-50 hover:to-slate-100',
      red: 'hover:from-red-50 hover:to-red-100',
      pink: 'hover:from-pink-50 hover:to-pink-100',
      indigo: 'hover:from-indigo-50 hover:to-indigo-100'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  if (!user) return null;

  return (
    <>
      {/* Notification */}
      {notification && (
        <div className={`fixed top-16 right-4 z-[10000] p-4 rounded-lg shadow-lg notification-enter hover-lift ${
          notification.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-emerald' : 
          notification.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200 shadow-orange' :
          'bg-blue-50 text-blue-700 border border-blue-200 shadow-blue'
        }`}>
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <UserCheck className="w-5 h-5 animate-bounce-in" />
            ) : notification.type === 'error' ? (
              <Shield className="w-5 h-5 animate-wiggle" />
            ) : (
              <Bell className="w-5 h-5 animate-pulse-soft" />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      <div className="relative" ref={menuRef}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 glass-effect rounded-lg hover:bg-white hover:shadow-lg transition-all duration-300 border border-slate-200/50 hover-lift hover-glow group"
        aria-label="قائمة المستخدم"
        aria-expanded={isOpen}
      >
        <div className="w-7 h-7 bg-emerald-gradient rounded-full flex items-center justify-center text-white text-xs font-bold shadow-emerald animate-glow hover-scale ring-1 ring-white/50 group-hover:ring-emerald-200">
          {getUserInitials()}
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-xs font-semibold gradient-text truncate max-w-24">{getUserDisplayName()}</p>
          <p className="text-xs text-slate-500 truncate max-w-24 lg:max-w-32">{user.email}</p>
        </div>
        <ChevronDown className={`w-3 h-3 text-slate-500 transition-all duration-300 ${isOpen ? 'rotate-180 text-emerald-600' : 'group-hover:text-emerald-600'}`} />
      </button>

      {isOpen && (
        <>
          {/* Enhanced Backdrop */}
          <div 
            className="fixed inset-0 user-menu-backdrop" 
            onClick={() => setIsOpen(false)}
            style={{ zIndex: 9999998 }}
          />
          
          {/* Enhanced Dropdown Menu */}
          <div 
            className="fixed w-[360px] user-menu-dropdown animate-bounce-in"
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
              zIndex: 9999999
            }}
          >
            {/* Enhanced User Info Header */}
            <div className="p-6 bg-gradient-to-br from-emerald-50/90 via-blue-50/70 to-purple-50/50 border-b border-slate-200/50 relative overflow-hidden">
              {/* Animated Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 rounded-full -translate-y-16 translate-x-16 animate-float"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-500 rounded-full translate-y-12 -translate-x-12 animate-pulse-soft"></div>
                <div className="absolute top-1/2 left-1/2 w-16 h-16 bg-purple-500 rounded-full -translate-x-8 -translate-y-8 animate-heartbeat"></div>
              </div>
              
              <div className="flex items-center gap-4 relative">
                <div className="w-16 h-16 bg-emerald-gradient rounded-full flex items-center justify-center text-white font-bold text-xl shadow-emerald animate-glow hover-scale ring-4 ring-white/50 relative">
                  {getUserInitials()}
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white animate-pulse-soft"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-slate-900 gradient-text text-lg truncate">{getUserDisplayName()}</h3>
                    <Crown className="w-4 h-4 text-amber-500 animate-pulse-soft flex-shrink-0" />
                  </div>
                  <div className="flex items-center gap-1 text-sm text-slate-600 mb-1">
                    <Mail className="w-3 h-3 animate-pulse-soft flex-shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="w-3 h-3 animate-pulse-soft flex-shrink-0" />
                    <span>عضو منذ {formatDate(user.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Enhanced User Status */}
            <div className="px-6 py-4 bg-gradient-to-r from-emerald-50/80 to-green-50/60 border-b border-slate-200/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <div className="relative">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse-soft shadow-emerald"></div>
                    <div className="absolute inset-0 w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
                  </div>
                  <UserCheck className="w-4 h-4 text-emerald-600 animate-pulse-soft" />
                  <span className="text-emerald-700 font-semibold">متصل الآن</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Activity className="w-3 h-3 animate-pulse-soft" />
                  <span>نشط</span>
                </div>
              </div>
            </div>

            {/* Enhanced Menu Items */}
            <div className="py-2 max-h-80 overflow-y-auto">
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <button
                    key={index}
                    onClick={item.action}
                    className={`w-full px-6 py-3 text-right hover:bg-gradient-to-r ${getHoverClasses(item.color)} transition-all duration-300 flex items-center gap-3 text-slate-700 hover:text-slate-900 hover-lift group`}
                  >
                    <div className={`p-2 rounded-lg ${getColorClasses(item.color)} transition-all duration-300 hover-rotate`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-medium block truncate">{item.label}</span>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{item.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Enhanced Quick Actions */}
            <div className="border-t border-slate-200/50 p-4 bg-gradient-to-r from-slate-50/50 to-gray-50/30">
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button 
                  onClick={handleLanguageToggle}
                  className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-all duration-300 hover-lift text-sm font-medium"
                >
                  <Globe className="w-4 h-4" />
                  {language === 'ar' ? 'العربية' : 'English'}
                </button>
                <button 
                  onClick={handleThemeToggle}
                  className="flex items-center justify-center gap-2 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-all duration-300 hover-lift text-sm font-medium"
                >
                  <Palette className="w-4 h-4" />
                  {theme === 'light' ? 'فاتح' : 'داكن'}
                </button>
              </div>
            </div>

            {/* Enhanced Sign Out */}
            <div className="border-t border-slate-200/50 p-3 bg-gradient-to-r from-red-50/40 to-orange-50/30">
              <button
                onClick={handleSignOut}
                className="w-full px-6 py-3 text-right hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 transition-all duration-300 flex items-center gap-3 text-red-600 hover:text-red-700 rounded-xl hover-lift group border border-transparent hover:border-red-200 hover:shadow-lg"
              >
                <div className="p-2 bg-red-100 rounded-lg group-hover:bg-red-200 transition-all duration-300 hover-rotate">
                  <LogOut className="w-4 h-4 text-red-600" />
                </div>
                <div className="flex-1">
                  <span className="font-semibold">تسجيل الخروج</span>
                  <p className="text-xs text-red-500">إنهاء الجلسة الحالية</p>
                </div>
              </button>
            </div>
          </div>
        </>
      )}
      </div>
    </>
  );
};