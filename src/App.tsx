import React, { useState, useEffect } from 'react';
import { Plus, Download, BarChart3, Search, Archive, BookOpen, CheckCircle, AlertCircle } from 'lucide-react';
import { TapeForm } from './components/TapeForm';
import { TapeCard } from './components/TapeCard';
import { TapeDetails } from './components/TapeDetails';
import { TapeEditForm } from './components/TapeEditForm';
import { DeleteConfirmDialog } from './components/DeleteConfirmDialog';
import { SearchFiltersComponent } from './components/SearchFilters';
import { Dashboard } from './components/Dashboard';
import { useTapes } from './hooks/useTapes';
import { Tape, SearchFilters } from './types/Tape';
import { exportTapesPDF, exportTapesExcel, exportFilteredData, exportDashboardAnalytics } from './utils/exportUtils';

type View = 'dashboard' | 'tapes' | 'search';

function App() {
  const { tapes, loading, error, addTape, updateTape, deleteTape, filterTapes } = useTapes();
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [showTapeForm, setShowTapeForm] = useState(false);
  const [editingTape, setEditingTape] = useState<Tape | null>(null);
  const [deletingTape, setDeletingTape] = useState<Tape | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedTape, setSelectedTape] = useState<Tape | null>(null);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({});
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const filteredTapes = filterTapes(searchFilters);

  const handleExport = (format: 'pdf' | 'excel') => {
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

  const handleAddTape = async (tape: Omit<Tape, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      await addTape(tape);
      setShowTapeForm(false);
      setNotification({ message: 'تم إضافة الشريط بنجاح', type: 'success' });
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
    { id: 'dashboard', icon: BarChart3, label: 'لوحة التحكم', count: tapes.length },
    { id: 'tapes', icon: Archive, label: 'الأشرطة', count: tapes.length },
    { id: 'search', icon: Search, label: 'البحث المتقدم', count: filteredTapes.length }
  ];

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-center animate-fade-in-up">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-200 mx-auto mb-4"></div>
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-600 border-t-transparent absolute top-0 left-1/2 transform -translate-x-1/2"></div>
          </div>
          <div className="animate-pulse-soft">
            <BookOpen className="w-8 h-8 text-green-600 mx-auto mb-2 animate-float" />
            <p className="text-gray-700 font-medium">جاري تحميل أرشيف الهدى والنور</p>
            <p className="text-gray-500 text-sm mt-1 loading-dots">يرجى الانتظار</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-center animate-bounce-in">
          <div className="text-red-600 text-6xl mb-4 animate-wiggle">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2 animate-fade-in-up">خطأ في الاتصال</h2>
          <p className="text-gray-600 mb-4 animate-fade-in-up">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-300 hover-lift animate-fade-in-up"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen gradient-bg transition-all duration-1000 ${isLoaded ? 'animate-fade-in' : ''}`} dir="rtl">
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

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-200 animate-slide-in-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 animate-fade-in-up">
              <div className="p-2 bg-green-100 rounded-lg hover-rotate animate-glow">
                <BookOpen className="w-6 h-6 text-green-600 animate-pulse-soft" />
              </div>
              <div>
                <h1 className="text-xl font-bold gradient-text">أرشيف الهدى والنور</h1>
                <p className="text-sm text-gray-600 animate-fade-in">للشيخ محمد ناصر الدين الألباني</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 animate-slide-in-right">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExport('pdf')}
                  className="px-4 py-2 text-sm text-gray-700 bg-white/80 backdrop-blur-sm rounded-lg hover:bg-gray-50 transition-colors duration-200 flex items-center gap-2 border border-gray-200 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  تصدير PDF
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  className="px-4 py-2 text-sm text-gray-700 bg-white/80 backdrop-blur-sm rounded-lg hover:bg-gray-50 transition-colors duration-200 flex items-center gap-2 border border-gray-200 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  تصدير Excel
                </button>
              </div>
              
              <button
                onClick={() => setShowTapeForm(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center gap-2 shadow-md"
              >
                <Plus className="w-4 h-4" />
                إضافة شريط
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0 animate-slide-in-left">
            <nav className="space-y-2 stagger-animation">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id as View)}
                  className={`sidebar-item w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-300 hover-lift ${
                    currentView === item.id
                      ? 'bg-green-100 text-green-700 border border-green-200 active animate-glow'
                      : 'text-gray-700 hover:bg-gray-100 hover-glow'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className={`w-5 h-5 ${currentView === item.id ? 'animate-pulse-soft' : ''}`} />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full animate-scale-in hover-scale">
                    {item.count}
                  </span>
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 animate-fade-in-up">
            {currentView === 'dashboard' && (
              <div className="animate-fade-in-up">
                <Dashboard tapes={tapes} />
              </div>
            )}
            
            {currentView === 'search' && (
              <div className="space-y-6 animate-fade-in-up">
                <SearchFiltersComponent
                  filters={searchFilters}
                  onFiltersChange={setSearchFilters}
                  onClearFilters={() => setSearchFilters({})}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 stagger-animation">
                  {filteredTapes.map((tape) => (
                    <div key={tape.id} className="card-interactive">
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
                    <Archive className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-float" />
                    <p className="text-gray-600 animate-fade-in-up">لا توجد أشرطة تطابق معايير البحث</p>
                  </div>
                )}
              </div>
            )}
            
            {currentView === 'tapes' && (
              <div className="space-y-6 animate-fade-in-up">
                <div className="flex items-center justify-between animate-slide-in-right">
                  <h2 className="text-2xl font-bold gradient-text">جميع الأشرطة</h2>
                  <p className="text-gray-600 animate-scale-in">{tapes.length} شريط</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 stagger-animation">
                  {tapes.map((tape) => (
                    <div key={tape.id} className="card-interactive">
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