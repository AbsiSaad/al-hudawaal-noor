import React, { useState, useEffect } from 'react';
import { Plus, Download, BarChart3, Search, Archive, BookOpen, CheckCircle, AlertCircle, Upload, LogIn, Settings } from 'lucide-react';
import { TapeForm } from './components/TapeForm';
import { TapeCard } from './components/TapeCard';
import { TapeDetails } from './components/TapeDetails';
import { TapeEditForm } from './components/TapeEditForm';
import { DeleteConfirmDialog } from './components/DeleteConfirmDialog';
import { SearchFiltersComponent } from './components/SearchFilters';
import { Dashboard } from './components/Dashboard';
import { ExcelImport } from './components/ExcelImport';
import { SettingsPage } from './components/SettingsPage';
import { ActivityLogPage } from './components/ActivityLog';
import { FavoritesPage } from './components/FavoritesPage';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { UserMenu } from './components/UserMenu';
import { useTapes } from './hooks/useTapes';
import { Tape, SearchFilters } from './types/Tape';
import { exportTapesPDF, exportTapesExcel, exportFilteredData, exportDashboardAnalytics, exportWordTemplate, exportComprehensiveWordReport } from './utils/exportUtils';
import { logSystemActivity } from './services/activityLogService';

type View = 'dashboard' | 'tapes' | 'search' | 'settings' | 'activity' | 'favorites';

function App() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <AppContent />
      </ProtectedRoute>
    </AuthProvider>
  );
}

function AppContent() {
  const { tapes, loading, error, addTape, addTapeWithDuplicateHandling, updateTape, deleteTape, filterTapes } = useTapes();
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [showTapeForm, setShowTapeForm] = useState(false);
  const [showExcelImport, setShowExcelImport] = useState(false);
  const [editingTape, setEditingTape] = useState<Tape | null>(null);
  const [deletingTape, setDeletingTape] = useState<Tape | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedTape, setSelectedTape] = useState<Tape | null>(null);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({});
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showToolsMenu, setShowToolsMenu] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const filteredTapes = filterTapes(searchFilters);

  const handleExport = async (format: 'pdf' | 'excel') => {
    try {
      let dataToExport: Tape[] = [];
      let exportTitle = '';
      
      // Determine what data to export based on current view
      switch (currentView) {
        case 'dashboard':
          exportDashboardAnalytics(tapes, format);
          setNotification({ 
            message: `تم تصدير تحليلات لوحة التحكم بصيغة ${format === 'pdf' ? 'PDF' : 'Excel'} بنجاح`, 
            type: 'success' 
          });
          return;
          
        case 'search':
          dataToExport = filteredTapes;
          exportTitle = 'نتائج_البحث';
          if (Object.keys(searchFilters).length > 0) {
            exportFilteredData(filteredTapes, searchFilters, format);
          } else {
            if (format === 'pdf') {
              exportTapesPDF(dataToExport, exportTitle);
            } else {
              exportTapesExcel(dataToExport, exportTitle);
            }
          }
          break;
          
        case 'tapes':
        default:
          dataToExport = tapes;
          exportTitle = 'جميع_الأشرطة';
          if (format === 'pdf') {
            exportTapesPDF(dataToExport, exportTitle);
          } else {
            exportTapesExcel(dataToExport, exportTitle);
          }
          break;
      }
      
      // تسجيل نشاط التصدير
      await logSystemActivity.export(format, dataToExport.length, currentView === 'search' ? searchFilters : undefined);
      
      setNotification({ 
        message: `تم تصدير البيانات بصيغة ${format === 'pdf' ? 'PDF' : 'Excel'} بنجاح`, 
        type: 'success' 
      });
      setTimeout(() => setNotification(null), 3000);
      
    } catch (error) {
      console.error('Export error:', error);
      setNotification({ 
        message: `حدث خطأ في تصدير البيانات: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`, 
        type: 'error' 
      });
      setTimeout(() => setNotification(null), 5000);
    }
  };

  const handleWordTemplate = () => {
    try {
      exportWordTemplate();
      setNotification({ 
        message: 'تم تصدير قالب Word بنجاح', 
        type: 'success' 
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('Word template export error:', error);
      setNotification({ 
        message: `حدث خطأ في تصدير القالب: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`, 
        type: 'error' 
      });
      setTimeout(() => setNotification(null), 5000);
    }
  };

  const handleComprehensiveReport = () => {
    try {
      exportComprehensiveWordReport(tapes);
      setNotification({ 
        message: 'تم تصدير التقرير الشامل بصيغة Word بنجاح', 
        type: 'success' 
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('Comprehensive report export error:', error);
      setNotification({ 
        message: `حدث خطأ في تصدير التقرير: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`, 
        type: 'error' 
      });
      setTimeout(() => setNotification(null), 5000);
    }
  };

  const handleExcelImport = async (importedTapes: Omit<Tape, 'id' | 'created_at' | 'updated_at'>[]) => {
    try {
      let successCount = 0;
      let skippedCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (const tape of importedTapes) {
        try {
          const result = await addTapeWithDuplicateHandling(tape);
          if (result) {
            successCount++;
          } else {
            skippedCount++;
          }
        } catch (err) {
          errorCount++;
          errors.push(`خطأ في استيراد الشريط ${tape.tape_number}: ${err instanceof Error ? err.message : 'خطأ غير معروف'}`);
        }
      }

      setShowExcelImport(false);
      
      // تسجيل نشاط الاستيراد
      if (successCount > 0) {
        await logSystemActivity.import(successCount, 'Excel', {
          total_processed: importedTapes.length,
          successful: successCount,
          skipped: skippedCount,
          errors: errorCount
        });
      }
      
      let message = '';
      if (successCount > 0) {
        message += `تم استيراد ${successCount} شريط بنجاح`;
      }
      if (skippedCount > 0) {
        message += `${message ? '، ' : ''}تم تخطي ${skippedCount} شريط (موجود مسبقاً)`;
      }
      if (errorCount > 0) {
        message += `${message ? '، ' : ''}${errorCount} أخطاء`;
      }
      
      if (successCount > 0 || skippedCount > 0) {
        setNotification({ 
          message: message || 'لم يتم استيراد أي شريط', 
          type: errorCount === 0 ? 'success' : 'error'
        });
      } else {
        setNotification({ 
          message: `فشل في استيراد جميع الأشرطة${errors.length > 0 ? '. ' + errors.slice(0, 3).join(', ') : ''}`, 
          type: 'error' 
        });
      }
      
      setTimeout(() => setNotification(null), 5000);
    } catch (err) {
      setNotification({ message: 'حدث خطأ في عملية الاستيراد', type: 'error' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleAddTape = async (tape: Omit<Tape, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const result = await addTapeWithDuplicateHandling(tape);
      setShowTapeForm(false);
      
      if (result) {
        setNotification({ message: 'تم إضافة الشريط بنجاح', type: 'success' });
      } else {
        setNotification({ message: 'الشريط موجود مسبقاً - تم تخطي الإضافة', type: 'info' });
      }
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      setNotification({ message: 'حدث خطأ في إضافة الشريط', type: 'error' });
      setTimeout(() => setNotification(null), 3000);
      throw err;
    }
  };

  const handleUpdateTape = async (id: string, updates: Partial<Tape>) => {
    try {
      const result = await updateTape(id, updates);
      if (result === null) {
        // Tape was not found for update
        setEditingTape(null);
        setNotification({ message: 'الشريط غير موجود أو تم حذفه من قبل مستخدم آخر', type: 'error' });
        setTimeout(() => setNotification(null), 3000);
      } else {
        setEditingTape(null);
        setNotification({ message: 'تم تحديث الشريط بنجاح', type: 'success' });
        setTimeout(() => setNotification(null), 3000);
      }
    } catch (err) {
      setNotification({ message: 'حدث خطأ في تحديث الشريط', type: 'error' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleDeleteTape = async () => {
    if (!deletingTape) return;
    
    try {
      setIsDeleting(true);
      await deleteTape(deletingTape.id);
      setDeletingTape(null);
      setNotification({ message: 'تم حذف الشريط بنجاح', type: 'success' });
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      setNotification({ message: 'حدث خطأ في حذف الشريط', type: 'error' });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setIsDeleting(false);
    }
  };

  const navItems = [
    { id: 'tapes', icon: Archive, label: 'الأشرطة', count: tapes.length },
    { id: 'search', icon: Search, label: 'البحث المتقدم', count: filteredTapes.length },
    { id: 'settings', icon: Settings, label: 'الإعدادات', count: 0 }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center animate-fade-in-up">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 mx-auto mb-4"></div>
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-600 border-t-transparent absolute top-0 left-1/2 transform -translate-x-1/2"></div>
          </div>
          <div className="animate-pulse-soft">
            <BookOpen className="w-8 h-8 text-emerald-600 mx-auto mb-2 animate-float" />
            <p className="text-slate-700 font-medium">جاري تحميل أرشيف الهدى والنور</p>
            <p className="text-gray-500 text-sm mt-1 loading-dots">يرجى الانتظار</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center animate-bounce-in">
          <div className="text-red-600 text-6xl mb-4 animate-wiggle">⚠️</div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2 animate-fade-in-up">خطأ في الاتصال</h2>
          <p className="text-slate-600 mb-4 animate-fade-in-up">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all duration-300 hover-lift animate-fade-in-up shadow-emerald"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-emerald-50/50 transition-all duration-1000 ${isLoaded ? 'animate-fade-in' : ''}`} dir="rtl">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg notification-enter hover-lift ${
          notification.type === 'success' 
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-emerald' 
            : notification.type === 'info'
            ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-blue'
            : 'bg-red-50 text-red-700 border border-red-200 shadow-orange'
        }`}>
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <CheckCircle className="w-5 h-5 animate-bounce-in" />
            ) : notification.type === 'info' ? (
              <AlertCircle className="w-5 h-5 animate-bounce-in text-blue-600" />
            ) : (
              <AlertCircle className="w-5 h-5 animate-wiggle" />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="navbar-glass navbar-sticky shadow-xl border-b border-slate-200/60 animate-slide-in-left" style={{ zIndex: 1000 }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3 animate-fade-in-up">
              <div className="p-1.5 bg-emerald-100 rounded-lg hover-rotate animate-glow">
                <BookOpen className="w-5 h-5 text-emerald-600 animate-pulse-soft" />
              </div>
              <div>
                <h1 className="text-lg font-bold gradient-text">أرشيف الهدى والنور</h1>
                <p className="text-xs text-slate-600 animate-fade-in">للشيخ محمد ناصر الدين الألباني</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 animate-slide-in-right">
              {/* Export buttons - hidden on mobile */}
              <div className="hidden lg:flex items-center gap-2 relative">
                {/* Tools Menu */}
                <div className="relative">
                  <button
                    onClick={() => setShowToolsMenu(!showToolsMenu)}
                    className="px-3 py-1.5 text-xs text-slate-700 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 flex items-center gap-1.5 border border-slate-200 shadow-sm hover-lift"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    الأدوات
                    <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showToolsMenu ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {showToolsMenu && (
                    <>
                      {/* Backdrop */}
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setShowToolsMenu(false)}
                      />
                      
                      {/* Dropdown Menu */}
                      <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-bounce-in">
                        <div className="p-2">
                          <div className="text-xs font-semibold text-slate-500 px-3 py-2 border-b border-slate-100">
                            أدوات التصدير والاستيراد
                          </div>
                          
                          {/* Export Section */}
                          <div className="py-1">
                            <button
                              onClick={() => {
                                handleExport('pdf');
                                setShowToolsMenu(false);
                              }}
                              className="w-full px-3 py-2 text-right hover:bg-red-50 transition-all duration-200 flex items-center gap-3 text-slate-700 hover:text-red-600 rounded-lg"
                            >
                              <div className="p-1.5 bg-red-100 rounded-lg">
                                <Download className="w-3.5 h-3.5 text-red-600" />
                              </div>
                              <div>
                                <span className="font-medium text-sm">تصدير PDF</span>
                                <p className="text-xs text-slate-500">تصدير البيانات بصيغة PDF</p>
                              </div>
                            </button>
                            
                            <button
                              onClick={() => {
                                handleExport('excel');
                                setShowToolsMenu(false);
                              }}
                              className="w-full px-3 py-2 text-right hover:bg-emerald-50 transition-all duration-200 flex items-center gap-3 text-slate-700 hover:text-emerald-600 rounded-lg"
                            >
                              <div className="p-1.5 bg-emerald-100 rounded-lg">
                                <Download className="w-3.5 h-3.5 text-emerald-600" />
                              </div>
                              <div>
                                <span className="font-medium text-sm">تصدير Excel</span>
                                <p className="text-xs text-slate-500">تصدير البيانات بصيغة Excel</p>
                              </div>
                            </button>
                            
                            <button
                              onClick={() => {
                                handleWordTemplate();
                                setShowToolsMenu(false);
                              }}
                              className="w-full px-3 py-2 text-right hover:bg-blue-50 transition-all duration-200 flex items-center gap-3 text-slate-700 hover:text-blue-600 rounded-lg"
                            >
                              <div className="p-1.5 bg-blue-100 rounded-lg">
                                <FileText className="w-3.5 h-3.5 text-blue-600" />
                              </div>
                              <div>
                                <span className="font-medium text-sm">قالب Word</span>
                                <p className="text-xs text-slate-500">قالب لتعبئة بيانات الشريط يدوياً</p>
                              </div>
                            </button>
                            
                            <button
                              onClick={() => {
                                handleComprehensiveReport();
                                setShowToolsMenu(false);
                              }}
                              className="w-full px-3 py-2 text-right hover:bg-purple-50 transition-all duration-200 flex items-center gap-3 text-slate-700 hover:text-purple-600 rounded-lg"
                            >
                              <div className="p-1.5 bg-purple-100 rounded-lg">
                                <BarChart3 className="w-3.5 h-3.5 text-purple-600" />
                              </div>
                              <div>
                                <span className="font-medium text-sm">تقرير شامل Word</span>
                                <p className="text-xs text-slate-500">تقرير تفصيلي بصيغة Word</p>
                              </div>
                            </button>
                          </div>
                          
                          {/* Import Section */}
                          <div className="border-t border-slate-100 pt-1">
                            <button
                              onClick={() => {
                                setShowExcelImport(true);
                                setShowToolsMenu(false);
                              }}
                              className="w-full px-3 py-2 text-right hover:bg-orange-50 transition-all duration-200 flex items-center gap-3 text-slate-700 hover:text-orange-600 rounded-lg"
                            >
                              <div className="p-1.5 bg-orange-100 rounded-lg">
                                <Upload className="w-3.5 h-3.5 text-orange-600" />
                              </div>
                              <div>
                                <span className="font-medium text-sm">استيراد Excel</span>
                                <p className="text-xs text-slate-500">استيراد البيانات من ملف Excel</p>
                              </div>
                            </button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
              
              {/* Add tape button - responsive */}
              <button
                onClick={() => setShowTapeForm(true)}
                className="px-3 py-1.5 bg-emerald-gradient text-white rounded-lg hover:shadow-emerald transition-all duration-200 flex items-center gap-1.5 shadow-md hover-lift text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">إضافة شريط</span>
                <span className="sm:hidden">إضافة</span>
              </button>
              
              {/* User Menu */}
              <div className="user-menu-button" style={{ zIndex: 1001 }}>
                <UserMenu onNavigate={setCurrentView} />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Sidebar */}
          <div className={`${sidebarCollapsed ? 'w-16' : 'w-64'} flex-shrink-0 animate-slide-in-left transition-all duration-300`}>
            {/* Sidebar Toggle Button */}
            <div className="mb-4">
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="w-full flex items-center justify-center p-3 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all duration-300 hover-lift"
                title={sidebarCollapsed ? 'توسيع الشريط الجانبي' : 'طي الشريط الجانبي'}
              >
                <div className={`transform transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                  </svg>
                </div>
              </button>
            </div>
            
            <nav className="space-y-2 stagger-animation">
              {/* Dashboard button */}
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`sidebar-item w-full flex items-center ${sidebarCollapsed ? 'justify-center px-3' : 'justify-between px-4'} py-3 rounded-lg transition-all duration-300 hover-lift ${
                  currentView === 'dashboard'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 active animate-glow shadow-emerald'
                    : 'text-slate-700 hover:bg-white/70 hover-glow glass-effect'
                }`}
                title={sidebarCollapsed ? 'لوحة التحكم' : ''}
              >
                <div className="flex items-center gap-3">
                  <BarChart3 className={`w-5 h-5 ${currentView === 'dashboard' ? 'animate-pulse-soft' : ''}`} />
                  {!sidebarCollapsed && <span className="font-medium">لوحة التحكم</span>}
                </div>
                {!sidebarCollapsed && (
                  <span className={`text-xs px-2 py-1 rounded-full animate-scale-in hover-scale ${
                    currentView === 'dashboard' 
                      ? 'bg-emerald-200 text-emerald-800' 
                      : 'bg-slate-200 text-slate-700'
                  }`}>
                    {tapes.length}
                  </span>
                )}
              </button>
              
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id as View)}
                  className={`sidebar-item w-full flex items-center ${sidebarCollapsed ? 'justify-center px-3' : 'justify-between px-4'} py-3 rounded-lg transition-all duration-300 hover-lift ${
                    currentView === item.id
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 active animate-glow shadow-emerald'
                      : 'text-slate-700 hover:bg-white/70 hover-glow glass-effect'
                  }`}
                  title={sidebarCollapsed ? item.label : ''}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className={`w-5 h-5 ${currentView === item.id ? 'animate-pulse-soft' : ''}`} />
                    {!sidebarCollapsed && <span className="font-medium">{item.label}</span>}
                  </div>
                  {!sidebarCollapsed && (
                    <span className={`text-xs px-2 py-1 rounded-full animate-scale-in hover-scale ${
                      currentView === item.id 
                        ? 'bg-emerald-200 text-emerald-800' 
                        : 'bg-slate-200 text-slate-700'
                    }`}>
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
              
              {/* Settings button */}
              <button
                onClick={() => setCurrentView('settings')}
                className={`sidebar-item w-full flex items-center ${sidebarCollapsed ? 'justify-center px-3' : 'justify-between px-4'} py-3 rounded-lg transition-all duration-300 hover-lift ${
                  currentView === 'settings'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 active animate-glow shadow-emerald'
                    : 'text-slate-700 hover:bg-white/70 hover-glow glass-effect'
                }`}
                title={sidebarCollapsed ? 'الإعدادات' : ''}
              >
                <div className="flex items-center gap-3">
                  <Settings className={`w-5 h-5 ${currentView === 'settings' ? 'animate-pulse-soft' : ''}`} />
                  {!sidebarCollapsed && <span className="font-medium">الإعدادات</span>}
                </div>
                {!sidebarCollapsed && (
                  <span className={`text-xs px-2 py-1 rounded-full animate-scale-in hover-scale ${
                    currentView === 'settings' 
                      ? 'bg-emerald-200 text-emerald-800' 
                      : 'bg-slate-200 text-slate-700'
                  }`}>
                    <Settings className="w-3 h-3" />
                  </span>
                )}
              </button>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 animate-fade-in-up main-content">
            {currentView === 'dashboard' && (
              <div className="animate-fade-in-up">
                <Dashboard tapes={tapes} />
              </div>
            )}
            
            {currentView === 'search' && (
              <div className="space-y-6 animate-fade-in-up">
                <SearchFiltersComponent
                  className="page-card"
                  filters={searchFilters}
                  onFiltersChange={setSearchFilters}
                  onClearFilters={() => setSearchFilters({})}
                />
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 stagger-animation">
                  {filteredTapes.map((tape) => (
                    <div key={tape.id} className="card-interactive page-card">
                      <TapeCard
                      tape={tape}
                      onViewDetails={setSelectedTape}
                      onEdit={setEditingTape}
                      onDelete={setDeletingTape}
                      />
                    </div>
                  ))}
                </div>
                
                {filteredTapes.length === 0 && (
                  <div className="text-center py-12 animate-bounce-in">
                    <Archive className="w-12 h-12 text-slate-400 mx-auto mb-4 animate-float" />
                    <p className="text-slate-600 animate-fade-in-up">لا توجد أشرطة تطابق معايير البحث</p>
                  </div>
                )}
              </div>
            )}
            
            {currentView === 'settings' && (
              <div className="animate-fade-in-up">
                <SettingsPage />
              </div>
            )}
            
            {currentView === 'activity' && (
              <div className="animate-fade-in-up">
                <ActivityLogPage onBack={() => setCurrentView('dashboard')} />
              </div>
            )}
            
            {currentView === 'favorites' && (
              <div className="animate-fade-in-up">
                <FavoritesPage onBack={() => setCurrentView('dashboard')} />
              </div>
            )}
            
            {currentView === 'tapes' && (
              <div className="space-y-6 animate-fade-in-up">
                <div className="flex items-center justify-between animate-slide-in-right">
                  <h2 className="text-2xl font-bold gradient-text">جميع الأشرطة</h2>
                  <p className="text-slate-600 animate-scale-in">{tapes.length} شريط</p>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 stagger-animation">
                  {tapes.map((tape) => (
                    <div key={tape.id} className="card-interactive page-card">
                      <TapeCard
                      tape={tape}
                      onViewDetails={setSelectedTape}
                      onEdit={setEditingTape}
                      onDelete={setDeletingTape}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showTapeForm && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <TapeForm
              onSubmit={handleAddTape}
              onCancel={() => setShowTapeForm(false)}
            />
          </div>
        </div>
      )}

      {showExcelImport && (
        <ExcelImport
          onImport={handleExcelImport}
          onClose={() => setShowExcelImport(false)}
        />
      )}

      {editingTape && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <TapeEditForm
              tape={editingTape}
              onSubmit={handleUpdateTape}
              onCancel={() => setEditingTape(null)}
            />
          </div>
        </div>
      )}

      {deletingTape && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <DeleteConfirmDialog
              tape={deletingTape}
              onConfirm={handleDeleteTape}
              onCancel={() => setDeletingTape(null)}
              isDeleting={isDeleting}
            />
          </div>
        </div>
      )}

      {selectedTape && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <TapeDetails
              tape={selectedTape}
              onClose={() => setSelectedTape(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;