import React, { useState } from 'react';
import { Plus, Download, BarChart3, Search, Archive, BookOpen } from 'lucide-react';
import { TapeForm } from './components/TapeForm';
import { TapeCard } from './components/TapeCard';
import { TapeDetails } from './components/TapeDetails';
import { TapeEditForm } from './components/TapeEditForm';
import { DeleteConfirmDialog } from './components/DeleteConfirmDialog';
import { SearchFiltersComponent } from './components/SearchFilters';
import { Dashboard } from './components/Dashboard';
import { useTapes } from './hooks/useTapes';
import { Tape, SearchFilters } from './types/Tape';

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

  const filteredTapes = filterTapes(searchFilters);

  const handleExport = (format: 'pdf' | 'excel') => {
    // Simulate export functionality
    alert(`تم تصدير البيانات بصيغة ${format === 'pdf' ? 'PDF' : 'Excel'}`);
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">خطأ في الاتصال</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'
        }`}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <BookOpen className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">أرشيف الهدى والنور</h1>
                <p className="text-sm text-gray-600">للشيخ محمد ناصر الدين الألباني</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExport('pdf')}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  تصدير PDF
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  تصدير Excel
                </button>
              </div>
              
              <button
                onClick={() => setShowTapeForm(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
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
          <div className="w-64 flex-shrink-0">
            <nav className="space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id as View)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                    currentView === item.id
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">
                    {item.count}
                  </span>
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {currentView === 'dashboard' && <Dashboard tapes={tapes} />}
            
            {currentView === 'search' && (
              <div className="space-y-6">
                <SearchFiltersComponent
                  filters={searchFilters}
                  onFiltersChange={setSearchFilters}
                  onClearFilters={() => setSearchFilters({})}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredTapes.map((tape) => (
                    <TapeCard
                      key={tape.id}
                      tape={tape}
                      onViewDetails={setSelectedTape}
                      onEdit={setEditingTape}
                      onDelete={setDeletingTape}
                    />
                  ))}
                </div>
                
                {filteredTapes.length === 0 && (
                  <div className="text-center py-12">
                    <Archive className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">لا توجد أشرطة تطابق معايير البحث</p>
                  </div>
                )}
              </div>
            )}
            
            {currentView === 'tapes' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">جميع الأشرطة</h2>
                  <p className="text-gray-600">{tapes.length} شريط</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {tapes.map((tape) => (
                    <TapeCard
                      key={tape.id}
                      tape={tape}
                      onViewDetails={setSelectedTape}
                      onEdit={setEditingTape}
                      onDelete={setDeletingTape}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showTapeForm && (
        <TapeForm
          onSubmit={handleAddTape}
          onCancel={() => setShowTapeForm(false)}
        />
      )}

      {editingTape && (
        <TapeEditForm
          tape={editingTape}
          onSubmit={handleUpdateTape}
          onCancel={() => setEditingTape(null)}
        />
      )}

      {deletingTape && (
        <DeleteConfirmDialog
          tape={deletingTape}
          onConfirm={handleDeleteTape}
          onCancel={() => setDeletingTape(null)}
          isDeleting={isDeleting}
        />
      )}

      {selectedTape && (
        <TapeDetails
          tape={selectedTape}
          onClose={() => setSelectedTape(null)}
        />
      )}
    </div>
  );
}

export default App;