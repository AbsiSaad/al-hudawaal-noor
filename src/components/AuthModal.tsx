import React, { useState } from 'react';
import { X, Mail, Lock, User, Eye, EyeOff, LogIn, UserPlus, KeyRound, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthMode = 'signin' | 'signup' | 'reset';

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({
    email: '',
    password: '',
    fullName: '',
    confirmPassword: ''
  });

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    const newErrors = {
      email: '',
      password: '',
      fullName: '',
      confirmPassword: ''
    };

    if (!formData.email) {
      newErrors.email = 'البريد الإلكتروني مطلوب';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'البريد الإلكتروني غير صحيح';
    }

    if (mode !== 'reset') {
      if (!formData.password) {
        newErrors.password = 'كلمة المرور مطلوبة';
      } else if (formData.password.length < 6) {
        newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
      }
    }

    if (mode === 'signup') {
      if (!formData.fullName) {
        newErrors.fullName = 'الاسم الكامل مطلوب';
      }

      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'تأكيد كلمة المرور مطلوب';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'كلمات المرور غير متطابقة';
      }
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setNotification(null);

    try {
      if (mode === 'signin') {
        const { error } = await signIn(formData.email, formData.password);
        if (error) {
          setNotification({ 
            message: error.message === 'Invalid login credentials' 
              ? 'بيانات تسجيل الدخول غير صحيحة' 
              : error.message, 
            type: 'error' 
          });
        } else {
          setNotification({ message: 'تم تسجيل الدخول بنجاح', type: 'success' });
          setTimeout(() => onClose(), 1500);
        }
      } else if (mode === 'signup') {
        const { error } = await signUp(formData.email, formData.password, formData.fullName);
        if (error) {
          setNotification({ 
            message: error.message === 'User already registered' 
              ? 'المستخدم مسجل مسبقاً' 
              : error.message, 
            type: 'error' 
          });
        } else {
          setNotification({ 
            message: 'تم إنشاء الحساب بنجاح. يرجى التحقق من بريدك الإلكتروني', 
            type: 'success' 
          });
          setTimeout(() => {
            setMode('signin');
            setNotification(null);
          }, 3000);
        }
      } else if (mode === 'reset') {
        const { error } = await resetPassword(formData.email);
        if (error) {
          setNotification({ message: error.message, type: 'error' });
        } else {
          setNotification({ 
            message: 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني', 
            type: 'success' 
          });
          setTimeout(() => {
            setMode('signin');
            setNotification(null);
          }, 3000);
        }
      }
    } catch (error) {
      setNotification({ 
        message: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى', 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      fullName: '',
      confirmPassword: ''
    });
    setErrors({
      email: '',
      password: '',
      fullName: '',
      confirmPassword: ''
    });
    setNotification(null);
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    resetForm();
  };

  if (!isOpen) return null;

  const getModeConfig = () => {
    switch (mode) {
      case 'signin':
        return {
          title: 'تسجيل الدخول',
          subtitle: 'أدخل بياناتك للوصول إلى أرشيف الهدى والنور',
          icon: LogIn,
          buttonText: 'تسجيل الدخول',
          color: 'emerald'
        };
      case 'signup':
        return {
          title: 'إنشاء حساب جديد',
          subtitle: 'انضم إلى أرشيف الهدى والنور',
          icon: UserPlus,
          buttonText: 'إنشاء الحساب',
          color: 'blue'
        };
      case 'reset':
        return {
          title: 'إعادة تعيين كلمة المرور',
          subtitle: 'أدخل بريدك الإلكتروني لإعادة تعيين كلمة المرور',
          icon: KeyRound,
          buttonText: 'إرسال رابط الإعادة',
          color: 'purple'
        };
    }
  };

  const config = getModeConfig();
  const Icon = config.icon;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-bounce-in">
        {/* Header */}
        <div className={`p-6 bg-gradient-to-r ${
          config.color === 'emerald' ? 'from-emerald-500 to-green-600' :
          config.color === 'blue' ? 'from-blue-500 to-indigo-600' :
          'from-purple-500 to-violet-600'
        } text-white relative`}>
          <button
            onClick={onClose}
            className="absolute top-4 left-4 p-2 hover:bg-white/20 rounded-full transition-all duration-200 hover-scale"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="text-center">
            <div className="p-3 bg-white/20 rounded-full w-16 h-16 mx-auto mb-4 hover-rotate">
              <Icon className="w-10 h-10 animate-pulse-soft" />
            </div>
            <h2 className="text-2xl font-bold mb-2">{config.title}</h2>
            <p className="text-white/90 text-sm">{config.subtitle}</p>
          </div>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`mx-6 mt-4 p-4 rounded-lg notification-enter ${
            notification.type === 'success' 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            <div className="flex items-center gap-2">
              {notification.type === 'success' ? (
                <CheckCircle className="w-5 h-5 animate-bounce-in" />
              ) : (
                <AlertCircle className="w-5 h-5 animate-wiggle" />
              )}
              <span className="text-sm">{notification.message}</span>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Full Name (Signup only) */}
          {mode === 'signup' && (
            <div className="space-y-2 animate-fade-in-up">
              <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                <User className="w-4 h-4" />
                الاسم الكامل
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-300 ${
                  errors.fullName 
                    ? 'border-red-300 focus:ring-red-500' 
                    : 'border-gray-300 focus:ring-blue-500 hover-glow'
                }`}
                placeholder="أدخل اسمك الكامل"
                disabled={loading}
              />
              {errors.fullName && (
                <p className="text-red-600 text-sm flex items-center gap-1 animate-wiggle">
                  <AlertCircle className="w-4 h-4" />
                  {errors.fullName}
                </p>
              )}
            </div>
          )}

          {/* Email */}
          <div className="space-y-2 animate-fade-in-up">
            <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              البريد الإلكتروني
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-300 ${
                errors.email 
                  ? 'border-red-300 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-blue-500 hover-glow'
              }`}
              placeholder="أدخل بريدك الإلكتروني"
              disabled={loading}
            />
            {errors.email && (
              <p className="text-red-600 text-sm flex items-center gap-1 animate-wiggle">
                <AlertCircle className="w-4 h-4" />
                {errors.email}
              </p>
            )}
          </div>

          {/* Password (not for reset) */}
          {mode !== 'reset' && (
            <div className="space-y-2 animate-fade-in-up">
              <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                <Lock className="w-4 h-4" />
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-300 ${
                    errors.password 
                      ? 'border-red-300 focus:ring-red-500' 
                      : 'border-gray-300 focus:ring-blue-500 hover-glow'
                  }`}
                  placeholder="أدخل كلمة المرور"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors hover-scale"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-600 text-sm flex items-center gap-1 animate-wiggle">
                  <AlertCircle className="w-4 h-4" />
                  {errors.password}
                </p>
              )}
            </div>
          )}

          {/* Confirm Password (Signup only) */}
          {mode === 'signup' && (
            <div className="space-y-2 animate-fade-in-up">
              <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                <Lock className="w-4 h-4" />
                تأكيد كلمة المرور
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-300 ${
                  errors.confirmPassword 
                    ? 'border-red-300 focus:ring-red-500' 
                    : 'border-gray-300 focus:ring-blue-500 hover-glow'
                }`}
                placeholder="أعد إدخال كلمة المرور"
                disabled={loading}
              />
              {errors.confirmPassword && (
                <p className="text-red-600 text-sm flex items-center gap-1 animate-wiggle">
                  <AlertCircle className="w-4 h-4" />
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg text-white font-medium transition-all duration-300 hover-lift disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
              config.color === 'emerald' ? 'bg-emerald-gradient hover:shadow-emerald' :
              config.color === 'blue' ? 'bg-blue-gradient hover:shadow-blue' :
              'bg-purple-gradient hover:shadow-purple'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                جاري المعالجة...
              </>
            ) : (
              <>
                <Icon className="w-5 h-5" />
                {config.buttonText}
              </>
            )}
          </button>

          {/* Mode Switching */}
          <div className="text-center space-y-2 pt-4 border-t border-gray-200">
            {mode === 'signin' && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors hover-scale"
                >
                  ليس لديك حساب؟ إنشاء حساب جديد
                </button>
                <br />
                <button
                  type="button"
                  onClick={() => switchMode('reset')}
                  className="text-purple-600 hover:text-purple-700 text-sm font-medium transition-colors hover-scale"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>
            )}
            
            {mode === 'signup' && (
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="text-emerald-600 hover:text-emerald-700 text-sm font-medium transition-colors hover-scale"
              >
                لديك حساب بالفعل؟ تسجيل الدخول
              </button>
            )}
            
            {mode === 'reset' && (
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="text-emerald-600 hover:text-emerald-700 text-sm font-medium transition-colors hover-scale"
              >
                العودة إلى تسجيل الدخول
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};