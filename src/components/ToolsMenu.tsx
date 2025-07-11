import React, { useState, useRef, useEffect } from 'react';
import { 
  Settings, 
  ChevronDown, 
  Download, 
  Upload, 
  FileText, 
  FileSpreadsheet,
  FileImage,
  BarChart3,
  Move,
  Wrench
} from 'lucide-react';

interface ToolsMenuProps {
  onExportPDF: () => void;
  onExportExcel: () => void;
  onImportExcel: () => void;
  onExportWordTemplate: () => void;
  onExportComprehensiveReport: () => void;
  onMoveToProperties: () => void;
}

export const ToolsMenu: React.FC<ToolsMenuProps> = ({
  onExportPDF,
  onExportExcel,
  onImportExcel,
  onExportWordTemplate,
  onExportComprehensiveReport,
  onMoveToProperties
}) => {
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
      const dropdownHeight = 400; // Approximate dropdown height
      
      // Check if dropdown should appear above the button
      const shouldShowAbove = rect.bottom + dropdownHeight > viewportHeight - 20;
      
      setDropdownPosition({
        top: shouldShowAbove 
          ? rect.top + window.scrollY - dropdownHeight - 8
          : rect.bottom + window.scrollY + 8,
        left: rect.left + window.scrollX
      });
    }
  }, [isOpen]);

  const menuItems = [
    {
      icon: Move,
      label: 'نقل لخصائص',
      description: 'نقل البيانات إلى نافذة الخصائص',
      color: 'blue',
      action: onMoveToProperties
    },
    {
      icon: FileImage,
      label: 'تصدير PDF',
      description: 'تصدير البيانات بصيغة PDF',
      color: 'red',
      action: onExportPDF
    },
    {
      icon: FileSpreadsheet,
      label: 'تصدير Excel',
      description: 'تصدير البيانات بصيغة Excel',
      color: 'emerald',
      action: onExportExcel
    },
    {
      icon: Upload,
      label: 'استيراد Excel',
      description: 'استيراد البيانات من ملف Excel',
      color: 'purple',
      action: onImportExcel
    },
    {
      icon: FileText,
      label: 'تصدير قالب Word',
      description: 'تصدير قالب Word لتعبئة البيانات يدوياً',
      color: 'indigo',
      action: onExportWordTemplate
    },
    {
      icon: BarChart3,
      label: 'تصدير تقرير شامل Word',
      description: 'تصدير تقرير شامل بصيغة Word',
      color: 'orange',
      action: onExportComprehensiveReport
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600 group-hover:bg-blue-200',
      red: 'bg-red-100 text-red-600 group-hover:bg-red-200',
      emerald: 'bg-emerald-100 text-emerald-600 group-hover:bg-emerald-200',
      purple: 'bg-purple-100 text-purple-600 group-hover:bg-purple-200',
      indigo: 'bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200',
      orange: 'bg-orange-100 text-orange-600 group-hover:bg-orange-200'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const getHoverClasses = (color: string) => {
    const colors = {
      blue: 'hover:from-blue-50 hover:to-blue-100',
      red: 'hover:from-red-50 hover:to-red-100',
      emerald: 'hover:from-emerald-50 hover:to-emerald-100',
      purple: 'hover:from-purple-50 hover:to-purple-100',
      indigo: 'hover:from-indigo-50 hover:to-indigo-100',
      orange: 'hover:from-orange-50 hover:to-orange-100'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const handleItemClick = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-10 z-[9998]" 
          onClick={() => setIsOpen(false)}
        />
      )}
      
      <div className="relative" ref={menuRef}>
        <button
          ref={buttonRef}
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-1.5 glass-effect rounded-lg hover:bg-white hover:shadow-lg transition-all duration-300 border border-slate-200/50 hover-lift hover-glow group text-xs"
          aria-label="قائمة الأدوات"
          aria-expanded={isOpen}
        >
          <div className="p-1 bg-slate-100 rounded group-hover:bg-slate-200 transition-colors">
            <Wrench className="w-3 h-3 text-slate-600 group-hover:text-slate-800" />
          </div>
          <span className="font-medium text-slate-700 group-hover:text-slate-900">الأدوات</span>
          <ChevronDown className={`w-3 h-3 text-slate-500 transition-all duration-300 ${isOpen ? 'rotate-180 text-emerald-600' : 'group-hover:text-emerald-600'}`} />
        </button>

        {isOpen && (
          <div 
            className="fixed w-[320px] bg-white/98 backdrop-blur-20 border border-slate-200/80 rounded-xl overflow-hidden shadow-2xl animate-bounce-in z-[9999]"
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`
            }}
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-slate-50/90 via-blue-50/70 to-emerald-50/50 border-b border-slate-200/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-lg hover-rotate animate-glow">
                  <Wrench className="w-5 h-5 text-emerald-600 animate-pulse-soft" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 gradient-text">الأدوات</h3>
                  <p className="text-xs text-slate-600">أدوات التصدير والاستيراد</p>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="py-2 max-h-80 overflow-y-auto">
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <button
                    key={index}
                    onClick={() => handleItemClick(item.action)}
                    className={`w-full px-4 py-3 text-right hover:bg-gradient-to-r ${getHoverClasses(item.color)} transition-all duration-300 flex items-center gap-3 text-slate-700 hover:text-slate-900 hover-lift group`}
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

            {/* Footer */}
            <div className="p-3 bg-gradient-to-r from-slate-50/50 to-gray-50/30 border-t border-slate-200/50">
              <p className="text-xs text-slate-500 text-center">
                اختر الأداة المناسبة لاحتياجاتك
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};