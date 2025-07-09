import React from 'react';
import { AlertTriangle, X, Trash2 } from 'lucide-react';
import { Tape } from '../types/Tape';

interface DeleteConfirmDialogProps {
  tape: Tape;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting?: boolean;
}

export const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
  tape,
  onConfirm,
  onCancel,
  isDeleting = false
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 modal-backdrop">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md modal-content animate-bounce-in">
        <div className="p-6 hover-slide">
          <div className="flex items-center justify-between mb-4 animate-slide-in-right">
            <div className="flex items-center gap-3 animate-fade-in">
              <div className="p-2 bg-red-100 rounded-full hover-rotate animate-wiggle">
                <AlertTriangle className="w-6 h-6 text-red-600 animate-pulse-soft" />
              </div>
              <h3 className="text-lg font-semibold text-red-700 animate-fade-in-up">تأكيد الحذف</h3>
            </div>
            <button
              onClick={onCancel}
              disabled={isDeleting}
              className="p-1 hover:bg-gray-100 rounded-full transition-all duration-300 hover-scale"
            >
              <X className="w-5 h-5 text-gray-500 hover:text-red-500" />
            </button>
          </div>

          <div className="mb-6 animate-fade-in-up">
            <p className="text-gray-700 mb-3 animate-slide-in-left">
              هل أنت متأكد من حذف الشريط التالي؟
            </p>
            <div className="bg-gray-50 rounded-lg p-4 border hover-glow animate-scale-in">
              <div className="flex items-center justify-between mb-2 animate-slide-in-right">
                <span className="font-semibold text-gray-900 animate-fade-in">شريط رقم {tape.tape_number}</span>
                <span className="text-sm text-gray-600 animate-fade-in">{tape.duration}</span>
              </div>
              <div className="text-sm text-gray-600 animate-fade-in-up">
                <span className="inline-block bg-gray-200 px-2 py-1 rounded text-xs hover-scale transition-all duration-300">
                  {tape.category}
                </span>
              </div>
            </div>
            <p className="text-red-600 text-sm mt-3 font-medium animate-wiggle">
              ⚠️ هذا الإجراء لا يمكن التراجع عنه
            </p>
          </div>

          <div className="flex justify-end gap-3 stagger-animation">
            <button
              onClick={onCancel}
              disabled={isDeleting}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all duration-300 hover-lift"
            >
              إلغاء
            </button>
            <button
              onClick={onConfirm}
              disabled={isDeleting}
              className="btn-primary px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-300 flex items-center gap-2 hover-glow"
            >
              <Trash2 className={`w-4 h-4 ${isDeleting ? 'animate-spin' : 'animate-wiggle'}`} />
              {isDeleting ? 'جاري الحذف...' : 'حذف الشريط'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};