import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Settings, Shield, ChevronDown, Mail, Calendar, UserCheck, Crown, Activity } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const UserMenu: React.FC = () => {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const dropdownHeight = 400; // Approximate dropdown height
      
      // Check if dropdown should appear above the button
      const shouldShowAbove = rect.bottom + dropdownHeight > viewportHeight;
      
      setDropdownPosition({
        top: shouldShowAbove 
          ? rect.top + window.scrollY - dropdownHeight - 8
          : rect.bottom + window.scrollY + 8,
        left: rect.right + window.scrollX - 320 // 320px is dropdown width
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

  if (!user) return null;

  return (
    <div className="relative" ref={menuRef}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-2 glass-effect rounded-xl hover:bg-white hover:shadow-lg transition-all duration-300 border border-slate-200/50 hover-lift hover-glow"
      >
        <div className="w-9 h-9 bg-emerald-gradient rounded-full flex items-center justify-center text-white text-sm font-bold shadow-emerald animate-glow hover-scale">
          {getUserInitials()}
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold gradient-text">{getUserDisplayName()}</p>
          <p className="text-xs text-slate-500">{user.email}</p>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-180 text-emerald-600' : ''}`} />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-[99998] bg-black/10 backdrop-blur-sm" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown Menu */}
          <div 
            className="fixed w-80 glass-effect rounded-2xl shadow-2xl border border-slate-200/50 overflow-hidden animate-bounce-in user-menu-dropdown backdrop-blur-xl"
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
              zIndex: 999999
            }}
          >
            {/* User Info Header */}
            <div className="p-6 bg-gradient-to-br from-emerald-50/80 via-blue-50/60 to-purple-50/40 border-b border-slate-200/50 relative overflow-hidden">
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 rounded-full -translate-y-16 translate-x-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-500 rounded-full translate-y-12 -translate-x-12"></div>
              </div>
              
              <div className="flex items-center gap-4 relative">
                <div className="w-14 h-14 bg-emerald-gradient rounded-full flex items-center justify-center text-white font-bold text-lg shadow-emerald animate-glow hover-scale ring-4 ring-white/50">
                {getUserInitials()}
              </div>
              <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-slate-900 gradient-text text-lg">{getUserDisplayName()}</h3>
                    <Crown className="w-4 h-4 text-amber-500 animate-pulse-soft" />
                  </div>
                  <div className="flex items-center gap-1 text-sm text-slate-600 mb-1">
                    <Mail className="w-3 h-3 animate-pulse-soft" />
                  {user.email}
                </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="w-3 h-3 animate-pulse-soft" />
                  عضو منذ {formatDate(user.created_at)}
                </div>
              </div>
              </div>
            </div>

            {/* User Status */}
            <div className="px-6 py-4 bg-gradient-to-r from-emerald-50/70 to-green-50/50 border-b border-slate-200/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse-soft shadow-emerald"></div>
                  <UserCheck className="w-4 h-4 text-emerald-600 animate-pulse-soft" />
                  <span className="text-emerald-700 font-semibold">متصل الآن</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Activity className="w-3 h-3 animate-pulse-soft" />
                  <span>نشط</span>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="py-3">
              <button
                onClick={() => setIsOpen(false)}
                className="w-full px-6 py-3 text-right hover:bg-gradient-to-r hover:from-slate-50 hover:to-blue-50 transition-all duration-300 flex items-center gap-3 text-slate-700 hover:text-slate-900 hover-lift group"
              >
                <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors duration-300 hover-rotate">
                  <User className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <span className="font-medium">الملف الشخصي</span>
                  <p className="text-xs text-slate-500">إدارة معلوماتك الشخصية</p>
                </div>
              </button>
              
              <button
                onClick={() => setIsOpen(false)}
                className="w-full px-6 py-3 text-right hover:bg-gradient-to-r hover:from-slate-50 hover:to-purple-50 transition-all duration-300 flex items-center gap-3 text-slate-700 hover:text-slate-900 hover-lift group"
              >
                <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors duration-300 hover-rotate">
                  <Settings className="w-4 h-4 text-purple-600" />
                </div>
                <div className="flex-1">
                  <span className="font-medium">الإعدادات</span>
                  <p className="text-xs text-slate-500">تخصيص تفضيلاتك</p>
                </div>
              </button>
              
              <button
                onClick={() => setIsOpen(false)}
                className="w-full px-6 py-3 text-right hover:bg-gradient-to-r hover:from-slate-50 hover:to-amber-50 transition-all duration-300 flex items-center gap-3 text-slate-700 hover:text-slate-900 hover-lift group"
              >
                <div className="p-2 bg-amber-100 rounded-lg group-hover:bg-amber-200 transition-colors duration-300 hover-rotate">
                  <Shield className="w-4 h-4 text-amber-600" />
                </div>
                <div className="flex-1">
                  <span className="font-medium">الأمان والخصوصية</span>
                  <p className="text-xs text-slate-500">حماية حسابك</p>
                </div>
              </button>
            </div>

            {/* Sign Out */}
            <div className="border-t border-slate-200/50 p-3 bg-gradient-to-r from-red-50/30 to-orange-50/20">
              <button
                onClick={handleSignOut}
                className="w-full px-6 py-3 text-right hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 transition-all duration-300 flex items-center gap-3 text-red-600 hover:text-red-700 rounded-xl hover-lift group border border-transparent hover:border-red-200"
              >
                <div className="p-2 bg-red-100 rounded-lg group-hover:bg-red-200 transition-colors duration-300 hover-rotate">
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
  );
};