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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-full">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">تأكيد الحذف</h3>
            </div>
            <button
              onClick={onCancel}
              disabled={isDeleting}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="mb-6">
            <p className="text-gray-700 mb-3">
              هل أنت متأكد من حذف الشريط التالي؟
            </p>
            <div className="bg-gray-50 rounded-lg p-4 border">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-gray-900">شريط رقم {tape.tape_number}</span>
                <span className="text-sm text-gray-600">{tape.duration}</span>
              </div>
              <div className="text-sm text-gray-600">
                <span className="inline-block bg-gray-200 px-2 py-1 rounded text-xs">
                  {tape.category}
                </span>
              </div>
            </div>
            <p className="text-red-600 text-sm mt-3 font-medium">
              ⚠️ هذا الإجراء لا يمكن التراجع عنه
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={onCancel}
              disabled={isDeleting}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              إلغاء
            </button>
            <button
              onClick={onConfirm}
              disabled={isDeleting}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              {isDeleting ? 'جاري الحذف...' : 'حذف الشريط'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};