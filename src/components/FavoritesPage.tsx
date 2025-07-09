import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Plus, 
  Search, 
  Filter, 
  Grid, 
  List, 
  Star, 
  Tag, 
  Calendar, 
  Edit, 
  Trash2, 
  FolderPlus, 
  Folder, 
  MoreVertical,
  ArrowLeft,
  BookOpen,
  Clock,
  User,
  Download,
  Share2,
  Copy,
  Eye,
  EyeOff,
  Settings,
  SortAsc,
  SortDesc,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites';
import { useTapes } from '../hooks/useTapes';
import { FavoriteFilters, CollectionColor, CreateCollectionData, UpdateCollectionData } from '../types/Favorites';
import { TapeCard } from './TapeCard';
import { TapeDetails } from './TapeDetails';
import { Tape } from '../types/Tape';

interface FavoritesPageProps {
  onBack?: () => void;
}

type ViewMode = 'grid' | 'list';
type SortBy = 'created_at' | 'tape_number' | 'category' | 'duration';
type SortOrder = 'asc' | 'desc';

export const FavoritesPage: React.FC<FavoritesPageProps> = ({ onBack }) => {
  const { 
    favorites, 
    collections, 
    stats, 
    loading, 
    error,
    loadFavorites,
    addToFavorites,
    removeFromFavorites,
    updateFavorite,
    createCollection,
    updateCollection,
    deleteCollection,
    addToCollection,
    removeFromCollection
  } = useFavorites();

  const { tapes } = useTapes();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortBy>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filters, setFilters] = useState<FavoriteFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTape, setSelectedTape] = useState<Tape | null>(null);
  const [selectedFavorites, setSelectedFavorites] = useState<string[]>([]);
  const [showCollectionForm, setShowCollectionForm] = useState(false);
  const [editingCollection, setEditingCollection] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [activeTab, setActiveTab] = useState<'favorites' | 'collections'>('favorites');

  useEffect(() => {
    loadFavorites(filters);
  }, [filters]);

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleFilterChange = (key: keyof FavoriteFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({});
  };

  const handleSort = (field: SortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const sortedFavorites = [...favorites].sort((a, b) => {
    let aValue: any, bValue: any;
    
    switch (sortBy) {
      case 'created_at':
        aValue = new Date(a.created_at);
        bValue = new Date(b.created_at);
        break;
      case 'tape_number':
        aValue = parseInt(a.tape?.tape_number || '0');
        bValue = parseInt(b.tape?.tape_number || '0');
        break;
      case 'category':
        aValue = a.tape?.category || '';
        bValue = b.tape?.category || '';
        break;
      case 'duration':
        aValue = a.tape?.duration || '';
        bValue = b.tape?.duration || '';
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const handleToggleFavorite = async (tapeId: string) => {
    try {
      const favorite = favorites.find(f => f.tape_id === tapeId);
      if (favorite) {
        await removeFromFavorites(tapeId);
        showNotification('تم إزالة الشريط من المفضلة');
      } else {
        await addToFavorites({ tape_id: tapeId });
        showNotification('تم إضافة الشريط للمفضلة');
      }
    } catch (error) {
      showNotification('حدث خطأ في تحديث المفضلة', 'error');
    }
  };

  const handleBulkRemove = async () => {
    if (selectedFavorites.length === 0) return;
    
    try {
      const tapeIds = selectedFavorites.map(favId => {
        const fav = favorites.find(f => f.id === favId);
        return fav?.tape_id;
      }).filter(Boolean) as string[];
      
      await Promise.all(tapeIds.map(tapeId => removeFromFavorites(tapeId)));
      setSelectedFavorites([]);
      showNotification(`تم إزالة ${tapeIds.length} شريط من المفضلة`);
    } catch (error) {
      showNotification('حدث خطأ في إزالة الأشرطة', 'error');
    }
  };

  const getCollectionColor = (color: CollectionColor) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-700 border-blue-200',
      emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      purple: 'bg-purple-100 text-purple-700 border-purple-200',
      orange: 'bg-orange-100 text-orange-700 border-orange-200',
      rose: 'bg-rose-100 text-rose-700 border-rose-200',
      teal: 'bg-teal-100 text-teal-700 border-teal-200',
      indigo: 'bg-indigo-100 text-indigo-700 border-indigo-200',
      amber: 'bg-amber-100 text-amber-700 border-amber-200'
    };
    return colors[color] || colors.blue;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderFavoritesTab = () => (
    <div className="space-y-6">
      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 stagger-animation">
          <div className="glass-effect p-4 rounded-xl border border-slate-200/50 hover-lift">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">إجمالي المفضلة</p>
                <p className="text-2xl font-bold gradient-text">{stats.total_favorites}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <Heart className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </div>

          <div className="glass-effect p-4 rounded-xl border border-slate-200/50 hover-lift">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">المجموعات</p>
                <p className="text-2xl font-bold gradient-text">{stats.total_collections}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Folder className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="glass-effect p-4 rounded-xl border border-slate-200/50 hover-lift">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">النشاط الأخير</p>
                <p className="text-2xl font-bold gradient-text">{stats.recent_activity}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>

          <div className="glass-effect p-4 rounded-xl border border-slate-200/50 hover-lift">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">أكثر التاجز</p>
                <p className="text-lg font-bold text-purple-600">
                  {stats.most_used_tags[0]?.tag || '-'}
                </p>
              </div>
              <div className="p-2 bg-purple-100 rounded-lg">
                <Tag className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center justify-between animate-slide-in-right">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                viewMode === 'grid' 
                  ? 'bg-emerald-100 text-emerald-600' 
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                viewMode === 'list' 
                  ? 'bg-emerald-100 text-emerald-600' 
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSort('created_at')}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm transition-all duration-200 ${
                sortBy === 'created_at' 
                  ? 'bg-blue-100 text-blue-600' 
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Calendar className="w-3 h-3" />
              التاريخ
              {sortBy === 'created_at' && (
                sortOrder === 'asc' ? <SortAsc className="w-3 h-3" /> : <SortDesc className="w-3 h-3" />
              )}
            </button>
            <button
              onClick={() => handleSort('tape_number')}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm transition-all duration-200 ${
                sortBy === 'tape_number' 
                  ? 'bg-blue-100 text-blue-600' 
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-3 h-3" />
              الرقم
              {sortBy === 'tape_number' && (
                sortOrder === 'asc' ? <SortAsc className="w-3 h-3" /> : <SortDesc className="w-3 h-3" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {selectedFavorites.length > 0 && (
            <button
              onClick={handleBulkRemove}
              className="flex items-center gap-2 px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all duration-200 text-sm"
            >
              <Trash2 className="w-3 h-3" />
              حذف المحدد ({selectedFavorites.length})
            </button>
          )}
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-3 py-1 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-all duration-200 text-sm"
          >
            <Filter className="w-3 h-3" />
            فلترة
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="glass-effect p-4 rounded-xl border border-slate-200/50 animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <input
                type="text"
                placeholder="البحث في المفضلة..."
                value={filters.search || ''}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
            <div>
              <input
                type="date"
                placeholder="من تاريخ"
                value={filters.date_from || ''}
                onChange={(e) => handleFilterChange('date_from', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
            <div>
              <input
                type="date"
                placeholder="إلى تاريخ"
                value={filters.date_to || ''}
                onChange={(e) => handleFilterChange('date_to', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors text-sm"
            >
              مسح الفلاتر
            </button>
          </div>
        </div>
      )}

      {/* Favorites Grid/List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-200 border-t-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-600">جاري تحميل المفضلة...</p>
        </div>
      ) : sortedFavorites.length === 0 ? (
        <div className="text-center py-12 animate-bounce-in">
          <Heart className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">لا توجد أشرطة مفضلة</h3>
          <p className="text-slate-600 mb-6">ابدأ بإضافة أشرطة إلى مفضلتك لتظهر هنا</p>
          <button
            onClick={() => onBack?.()}
            className="px-6 py-2 bg-emerald-gradient text-white rounded-lg hover:shadow-emerald transition-all duration-300 hover-lift"
          >
            تصفح الأشرطة
          </button>
        </div>
      ) : (
        <div className={`${
          viewMode === 'grid' 
            ? 'grid grid-cols-1 lg:grid-cols-2 gap-4' 
            : 'space-y-4'
        } stagger-animation`}>
          {sortedFavorites.map((favorite) => (
            <div key={favorite.id} className="relative group">
              {viewMode === 'grid' ? (
                <div className="card-interactive page-card">
                  <TapeCard
                    tape={favorite.tape}
                    onViewDetails={setSelectedTape}
                    onEdit={() => {}}
                    onDelete={() => handleToggleFavorite(favorite.tape_id)}
                  />
                  {/* Favorite indicator */}
                  <div className="absolute top-2 right-2">
                    <Heart className="w-5 h-5 text-red-500 fill-current" />
                  </div>
                  {/* Selection checkbox */}
                  <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <input
                      type="checkbox"
                      checked={selectedFavorites.includes(favorite.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedFavorites(prev => [...prev, favorite.id]);
                        } else {
                          setSelectedFavorites(prev => prev.filter(id => id !== favorite.id));
                        }
                      }}
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                    />
                  </div>
                </div>
              ) : (
                <div className="glass-effect p-4 rounded-xl border border-slate-200/50 hover-lift">
                  <div className="flex items-center gap-4">
                    <input
                      type="checkbox"
                      checked={selectedFavorites.includes(favorite.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedFavorites(prev => [...prev, favorite.id]);
                        } else {
                          setSelectedFavorites(prev => prev.filter(id => id !== favorite.id));
                        }
                      }}
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                    />
                    <Heart className="w-5 h-5 text-red-500 fill-current flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-slate-900 truncate">
                          شريط رقم {favorite.tape?.tape_number}
                        </h3>
                        <span className="text-xs text-slate-500">
                          {formatDate(favorite.created_at)}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-600">
                        <span>{favorite.tape?.category}</span>
                        <span>{favorite.tape?.duration}</span>
                        <span>{favorite.tape?.audio_quality}</span>
                      </div>
                      {favorite.notes && (
                        <p className="text-sm text-slate-600 mt-1 truncate">{favorite.notes}</p>
                      )}
                      {favorite.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {favorite.tags.map(tag => (
                            <span key={tag} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedTape(favorite.tape)}
                        className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleFavorite(favorite.tape_id)}
                        className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderCollectionsTab = () => (
    <div className="space-y-6">
      {/* Collections Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">المجموعات ({collections.length})</h3>
        <button
          onClick={() => setShowCollectionForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-gradient text-white rounded-lg hover:shadow-emerald transition-all duration-300 hover-lift"
        >
          <FolderPlus className="w-4 h-4" />
          مجموعة جديدة
        </button>
      </div>

      {/* Collections Grid */}
      {collections.length === 0 ? (
        <div className="text-center py-12 animate-bounce-in">
          <Folder className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">لا توجد مجموعات</h3>
          <p className="text-slate-600 mb-6">أنشئ مجموعات لتنظيم أشرطتك المفضلة</p>
          <button
            onClick={() => setShowCollectionForm(true)}
            className="px-6 py-2 bg-emerald-gradient text-white rounded-lg hover:shadow-emerald transition-all duration-300 hover-lift"
          >
            إنشاء مجموعة
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-animation">
          {collections.map((collection) => (
            <div key={collection.id} className="glass-effect p-6 rounded-xl border border-slate-200/50 hover-lift card-interactive">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${getCollectionColor(collection.color)}`}>
                    <Folder className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">{collection.name}</h4>
                    <p className="text-sm text-slate-600">{collection.items_count} عنصر</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {collection.is_public && (
                    <Eye className="w-4 h-4 text-green-600" title="مجموعة عامة" />
                  )}
                  <button className="p-1 text-slate-600 hover:text-slate-800 rounded">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {collection.description && (
                <p className="text-sm text-slate-600 mb-4 line-clamp-2">{collection.description}</p>
              )}
              
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{formatDate(collection.created_at)}</span>
                <div className="flex items-center gap-2">
                  <button className="text-blue-600 hover:text-blue-700">
                    <Edit className="w-3 h-3" />
                  </button>
                  <button className="text-red-600 hover:text-red-700">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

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
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 hover-scale"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
          )}
          <div>
            <h2 className="text-2xl font-bold gradient-text flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg hover-rotate animate-glow">
                <Heart className="w-6 h-6 text-red-600 animate-heartbeat" />
              </div>
              المفضلة
            </h2>
            <p className="text-slate-600 animate-fade-in mt-1">أشرطتك المحفوظة ومجموعاتك المنظمة</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('favorites')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
            activeTab === 'favorites'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          المفضلة
        </button>
        <button
          onClick={() => setActiveTab('collections')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
            activeTab === 'collections'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          المجموعات
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'favorites' ? renderFavoritesTab() : renderCollectionsTab()}

      {/* Tape Details Modal */}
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
};