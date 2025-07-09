import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Settings, Shield, ChevronDown, Mail, Calendar, UserCheck } from 'lucide-react';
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
      setDropdownPosition({
        top: rect.bottom + window.scrollY + 8,
        left: rect.left + window.scrollX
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
        className="flex items-center gap-3 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-white hover:shadow-md transition-all duration-200 border border-slate-200 hover-lift"
      >
        <div className="w-8 h-8 bg-emerald-gradient rounded-full flex items-center justify-center text-white text-sm font-medium animate-glow">
          {getUserInitials()}
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-slate-900">{getUserDisplayName()}</p>
          <p className="text-xs text-slate-600">{user.email}</p>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-[9998]" 
            onClick={() => setIsOpen(false)}
          />
          <div 
            className="fixed w-80 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-[9999] animate-bounce-in user-menu-dropdown"
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
              transform: 'translateX(-100%)'
            }}
          >
        </>
      )}

      {isOpen && (
          )
          }
        <div className="contents">
          {/* User Info Header */}
          <div className="p-4 bg-gradient-to-r from-emerald-50 to-blue-50 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-gradient rounded-full flex items-center justify-center text-white font-medium text-lg animate-glow">
                {getUserInitials()}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900 gradient-text">{getUserDisplayName()}</h3>
                <div className="flex items-center gap-1 text-sm text-slate-600 mt-1">
                  <Mail className="w-3 h-3" />
                  {user.email}
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                  <Calendar className="w-3 h-3" />
                  عضو منذ {formatDate(user.created_at)}
                </div>
              </div>
            </div>
          </div>

          {/* User Status */}
          <div className="p-3 bg-emerald-50/50 border-b border-slate-200">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse-soft"></div>
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span className="text-emerald-700 font-medium">متصل الآن</span>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            <button
              onClick={() => setIsOpen(false)}
              className="w-full px-4 py-3 text-right hover:bg-slate-50 transition-colors flex items-center gap-3 text-slate-700 hover:text-slate-900"
            >
              <User className="w-4 h-4" />
              <span>الملف الشخصي</span>
            </button>
            
            <button
              onClick={() => setIsOpen(false)}
              className="w-full px-4 py-3 text-right hover:bg-slate-50 transition-colors flex items-center gap-3 text-slate-700 hover:text-slate-900"
            >
              <Settings className="w-4 h-4" />
              <span>الإعدادات</span>
            </button>
            
            <button
              onClick={() => setIsOpen(false)}
              className="w-full px-4 py-3 text-right hover:bg-slate-50 transition-colors flex items-center gap-3 text-slate-700 hover:text-slate-900"
            >
              <Shield className="w-4 h-4" />
              <span>الأمان والخصوصية</span>
            </button>
          </div>

          {/* Sign Out */}
          <div className="border-t border-slate-200 p-2">
            <button
              onClick={handleSignOut}
              className="w-full px-4 py-3 text-right hover:bg-red-50 transition-colors flex items-center gap-3 text-red-600 hover:text-red-700 rounded-lg"
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
        </div>
      )}
    </div>
  );
};