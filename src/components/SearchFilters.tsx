import React from 'react';
import { Search, Filter, X } from 'lucide-react';
import { Category, AudioQuality, NoiseType, BroadcastEvaluation, SearchFilters } from '../types/Tape';
import { questionTypeOptions, subjectOptions, materialClassificationOptions, assigneeOptions } from '../data/mockData';

interface SearchFiltersProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  onClearFilters: () => void;
}

export const SearchFiltersComponent: React.FC<SearchFiltersProps> = ({
  filters,
  onFiltersChange,
  onClearFilters
}) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const handleTagToggle = (tag: string, field: 'question_types' | 'subject_classification' | 'material_classification') => {
    const currentTags = filters[field] || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];
    handleFilterChange(field, newTags);
  };

  const hasActiveFilters = Object.values(filters).some(value => 
    Array.isArray(value) ? value.length > 0 : value !== '' && value !== undefined
  );

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Search className="w-5 h-5" />
            البحث والفلترة
          </h3>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                onClick={onClearFilters}
                className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                مسح الفلاتر
              </button>
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="البحث في النصوص والعناوين..."
              value={filters.search_text || ''}
              onChange={(e) => handleFilterChange('search_text', e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {isExpanded && (
            <div className="space-y-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    التصنيف
                  </label>
                  <select
                    value={filters.category || ''}
                    onChange={(e) => handleFilterChange('category', e.target.value as Category)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">جميع التصنيفات</option>
                    {Object.values(Category).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    جودة الصوت
                  </label>
                  <select
                    value={filters.audio_quality || ''}
                    onChange={(e) => handleFilterChange('audio_quality', e.target.value as AudioQuality)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">جميع الجودات</option>
                    {Object.values(AudioQuality).map(quality => (
                      <option key={quality} value={quality}>{quality}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    نوع الشوشرة
                  </label>
                  <select
                    value={filters.noise_type || ''}
                    onChange={(e) => handleFilterChange('noise_type', e.target.value as NoiseType)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">جميع الأنواع</option>
                    {Object.values(NoiseType).map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    تقييم إمكانية البث
                  </label>
                  <select
                    value={filters.broadcast_evaluation || ''}
                    onChange={(e) => handleFilterChange('broadcast_evaluation', e.target.value as BroadcastEvaluation)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">جميع التقييمات</option>
                    {Object.values(BroadcastEvaluation).map(evaluation => (
                      <option key={evaluation} value={evaluation}>{evaluation}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    تقييم المادة
                  </label>
                  <select
                    value={filters.material_rating || ''}
                    onChange={(e) => handleFilterChange('material_rating', parseInt(e.target.value) || undefined)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">جميع التقييمات</option>
                    {[1, 2, 3, 4, 5].map(rating => (
                      <option key={rating} value={rating}>{rating} نجوم</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المكلف بالدراسة
                  </label>
                  <select
                    value={filters.study_assignee || ''}
                    onChange={(e) => handleFilterChange('study_assignee', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">جميع المكلفين</option>
                    {assigneeOptions.map(assignee => (
                      <option key={assignee} value={assignee}>{assignee}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المكلف بالتحرير
                  </label>
                  <select
                    value={filters.editing_assignee || ''}
                    onChange={(e) => handleFilterChange('editing_assignee', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">جميع المكلفين</option>
                    {assigneeOptions.map(assignee => (
                      <option key={assignee} value={assignee}>{assignee}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  التقسيم الموضوعي للمادة
                </label>
                <div className="flex flex-wrap gap-2">
                  {materialClassificationOptions.map(classification => (
                    <button
                      key={classification}
                      onClick={() => handleTagToggle(classification, 'material_classification')}
                      className={`px-3 py-1 rounded-full text-sm transition-all ${
                        filters.material_classification?.includes(classification)
                          ? 'bg-green-100 text-green-700 border border-green-300'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {classification}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  أنواع الأسئلة
                </label>
                <div className="flex flex-wrap gap-2">
                  {questionTypeOptions.map(type => (
                    <button
                      key={type}
                      onClick={() => handleTagToggle(type, 'question_types')}
                      className={`px-3 py-1 rounded-full text-sm transition-all ${
                        filters.question_types?.includes(type)
                          ? 'bg-green-100 text-green-700 border border-green-300'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  التصنيف الموضوعي
                </label>
                <div className="flex flex-wrap gap-2">
                  {subjectOptions.map(subject => (
                    <button
                      key={subject}
                      onClick={() => handleTagToggle(subject, 'subject_classification')}
                      className={`px-3 py-1 rounded-full text-sm transition-all ${
                        filters.subject_classification?.includes(subject)
                          ? 'bg-green-100 text-green-700 border border-green-300'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};