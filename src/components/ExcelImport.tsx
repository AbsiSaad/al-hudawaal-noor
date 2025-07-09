import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, X, Download, Info } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Tape, Category, AudioQuality, NoiseType, BroadcastEvaluation } from '../types/Tape';

interface ExcelImportProps {
  onImport: (tapes: Omit<Tape, 'id' | 'created_at' | 'updated_at'>[]) => Promise<void>;
  onClose: () => void;
}

interface ImportResult {
  success: boolean;
  data?: Omit<Tape, 'id' | 'created_at' | 'updated_at'>[];
  errors?: string[];
  warnings?: string[];
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

export const ExcelImport: React.FC<ExcelImportProps> = ({ onImport, onClose }) => {
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const requiredColumns = [
    'رقم الشريط',
    'الطول الزمني',
    'التصنيف',
    'جودة الصوت'
  ];

  const columnMapping = {
    'رقم الشريط': 'tape_number',
    'الطول الزمني': 'duration',
    'التصنيف': 'category',
    'جودة الصوت': 'audio_quality',
    'العلاقة التسلسلية': 'sequence_relation',
    'أنواع الأسئلة': 'question_types',
    'التصنيف الموضوعي': 'subject_classification',
    'التقسيم الموضوعي للمادة': 'material_classification',
    'الموضوع الرئيسي': 'main_topic',
    'نوع الشوشرة': 'noise_type',
    'طول المادة بعد الدراسة': 'duration_after_study',
    'طول المادة بعد التحرير': 'duration_after_editing',
    'المكلف بالدراسة': 'study_assignee',
    'المكلف بالتحرير': 'editing_assignee',
    'تقييم إمكانية البث': 'broadcast_evaluation',
    'تقييم المادة': 'material_rating',
    'يوجد ماركات': 'has_markers',
    'يوجد ماركات محتوى': 'has_content_markers',
    'مصدر التحميل': 'source_location',
    'رابط التحميل': 'download_link',
    'رابط المصدر': 'source_link',
    'رابط الخام': 'raw_link',
    'رابط الجاهز': 'ready_link',
    'نص التفريغ': 'transcription_text'
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setValidationErrors([]);
      setShowPreview(false);
      setPreviewData([]);
    }
  };

  const validateRow = (row: any, rowIndex: number): ValidationError[] => {
    const errors: ValidationError[] = [];

    // Check required fields
    requiredColumns.forEach(column => {
      if (!row[column] || row[column].toString().trim() === '') {
        errors.push({
          row: rowIndex + 2, // +2 because Excel rows start at 1 and we have header
          field: column,
          message: `الحقل "${column}" مطلوب`
        });
      }
    });

    // Validate category
    if (row['التصنيف'] && !Object.values(Category).includes(row['التصنيف'])) {
      errors.push({
        row: rowIndex + 2,
        field: 'التصنيف',
        message: `قيمة غير صحيحة للتصنيف: ${row['التصنيف']}`
      });
    }

    // Validate audio quality
    if (row['جودة الصوت'] && !Object.values(AudioQuality).includes(row['جودة الصوت'])) {
      errors.push({
        row: rowIndex + 2,
        field: 'جودة الصوت',
        message: `قيمة غير صحيحة لجودة الصوت: ${row['جودة الصوت']}`
      });
    }

    // Validate duration format
    if (row['الطول الزمني']) {
      const durationRegex = /^\d{1,2}:\d{2}(:\d{2})?$/;
      if (!durationRegex.test(row['الطول الزمني'])) {
        errors.push({
          row: rowIndex + 2,
          field: 'الطول الزمني',
          message: `تنسيق غير صحيح للطول الزمني. استخدم تنسيق HH:MM أو HH:MM:SS`
        });
      }
    }

    // Validate noise type
    if (row['نوع الشوشرة'] && row['نوع الشوشرة'] !== '' && !Object.values(NoiseType).includes(row['نوع الشوشرة'])) {
      errors.push({
        row: rowIndex + 2,
        field: 'نوع الشوشرة',
        message: `قيمة غير صحيحة لنوع الشوشرة: ${row['نوع الشوشرة']}`
      });
    }

    // Validate broadcast evaluation
    if (row['تقييم إمكانية البث'] && row['تقييم إمكانية البث'] !== '' && !Object.values(BroadcastEvaluation).includes(row['تقييم إمكانية البث'])) {
      errors.push({
        row: rowIndex + 2,
        field: 'تقييم إمكانية البث',
        message: `قيمة غير صحيحة لتقييم إمكانية البث: ${row['تقييم إمكانية البث']}`
      });
    }

    // Validate material rating
    if (row['تقييم المادة'] && row['تقييم المادة'] !== '') {
      const rating = parseInt(row['تقييم المادة']);
      if (isNaN(rating) || rating < 0 || rating > 5) {
        errors.push({
          row: rowIndex + 2,
          field: 'تقييم المادة',
          message: `تقييم المادة يجب أن يكون رقم من 0 إلى 5`
        });
      }
    }

    return errors;
  };

  const parseExcelData = (data: any[]): ImportResult => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const validationErrors: ValidationError[] = [];
    const tapes: Omit<Tape, 'id' | 'created_at' | 'updated_at'>[] = [];

    // Check if required columns exist
    const firstRow = data[0];
    const missingColumns = requiredColumns.filter(col => !(col in firstRow));
    if (missingColumns.length > 0) {
      errors.push(`الأعمدة المطلوبة التالية مفقودة: ${missingColumns.join(', ')}`);
      return { success: false, errors };
    }

    data.forEach((row, index) => {
      const rowErrors = validateRow(row, index);
      validationErrors.push(...rowErrors);

      if (rowErrors.length === 0) {
        try {
          const tape: Omit<Tape, 'id' | 'created_at' | 'updated_at'> = {
            tape_number: row['رقم الشريط'].toString().trim(),
            duration: row['الطول الزمني'].toString().trim(),
            category: row['التصنيف'] as Category,
            audio_quality: row['جودة الصوت'] as AudioQuality,
            sequence_relation: row['العلاقة التسلسلية']?.toString().trim() || '',
            question_types: row['أنواع الأسئلة'] ? 
              row['أنواع الأسئلة'].toString().split(',').map((s: string) => s.trim()).filter((s: string) => s) : [],
            subject_classification: row['التصنيف الموضوعي'] ? 
              row['التصنيف الموضوعي'].toString().split(',').map((s: string) => s.trim()).filter((s: string) => s) : [],
            material_classification: row['التقسيم الموضوعي للمادة'] ? 
              row['التقسيم الموضوعي للمادة'].toString().split(',').map((s: string) => s.trim()).filter((s: string) => s) : [],
            main_topic: row['الموضوع الرئيسي']?.toString().trim() || '',
            noise_type: row['نوع الشوشرة']?.toString().trim() || '',
            duration_after_study: row['طول المادة بعد الدراسة']?.toString().trim() || '',
            duration_after_editing: row['طول المادة بعد التحرير']?.toString().trim() || '',
            study_assignee: row['المكلف بالدراسة']?.toString().trim() || '',
            editing_assignee: row['المكلف بالتحرير']?.toString().trim() || '',
            broadcast_evaluation: row['تقييم إمكانية البث']?.toString().trim() || '',
            material_rating: row['تقييم المادة'] ? parseInt(row['تقييم المادة']) || 0 : 0,
            has_markers: row['يوجد ماركات'] ? 
              (row['يوجد ماركات'].toString().toLowerCase() === 'نعم' || row['يوجد ماركات'].toString().toLowerCase() === 'true') : false,
            has_content_markers: row['يوجد ماركات محتوى'] ? 
              (row['يوجد ماركات محتوى'].toString().toLowerCase() === 'نعم' || row['يوجد ماركات محتوى'].toString().toLowerCase() === 'true') : false,
            source_location: row['مصدر التحميل']?.toString().trim() || '',
            download_link: row['رابط التحميل']?.toString().trim() || '',
            source_link: row['رابط المصدر']?.toString().trim() || '',
            raw_link: row['رابط الخام']?.toString().trim() || '',
            ready_link: row['رابط الجاهز']?.toString().trim() || '',
            transcription_text: row['نص التفريغ']?.toString().trim() || ''
          };

          tapes.push(tape);
        } catch (error) {
          errors.push(`خطأ في معالجة الصف ${index + 2}: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
        }
      }
    });

    setValidationErrors(validationErrors);

    if (validationErrors.length > 0) {
      errors.push(`تم العثور على ${validationErrors.length} خطأ في التحقق من صحة البيانات`);
    }

    if (tapes.length === 0 && errors.length === 0) {
      errors.push('لم يتم العثور على بيانات صحيحة للاستيراد');
    }

    if (tapes.length > 0 && validationErrors.length > 0) {
      warnings.push(`سيتم استيراد ${tapes.length} شريط فقط من أصل ${data.length} بسبب أخطاء التحقق`);
    }

    return {
      success: tapes.length > 0,
      data: tapes,
      errors: errors.length > 0 ? errors : undefined,
      warnings: warnings.length > 0 ? warnings : undefined
    };
  };

  const handlePreview = async () => {
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      setPreviewData(jsonData.slice(0, 5)); // Show first 5 rows for preview
      setShowPreview(true);

      // Also run validation for preview
      const result = parseExcelData(jsonData);
      setResult(result);
    } catch (error) {
      setResult({
        success: false,
        errors: [`خطأ في قراءة الملف: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`]
      });
    }
  };

  const handleImport = async () => {
    if (!file || !result?.data) return;

    setImporting(true);
    try {
      await onImport(result.data);
      setResult({
        success: true,
        data: result.data
      });
    } catch (error) {
      setResult({
        success: false,
        errors: [`خطأ في الاستيراد: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`]
      });
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    const templateData = [{
      'رقم الشريط': '234',
      'الطول الزمني': '01:18:22',
      'التصنيف': 'فتاوى',
      'جودة الصوت': 'جيد',
      'العلاقة التسلسلية': 'يتبع شريط 233',
      'أنواع الأسئلة': 'فقه, منهج',
      'التصنيف الموضوعي': 'باب الصيام, صلاة التراويح',
      'التقسيم الموضوعي للمادة': 'فقه الصيام, أحكام التراويح',
      'الموضوع الرئيسي': 'أحكام الصيام والتراويح',
      'نوع الشوشرة': 'بيئة التسجيل',
      'طول المادة بعد الدراسة': '01:15:30',
      'طول المادة بعد التحرير': '01:12:45',
      'المكلف بالدراسة': 'أحمد محمد',
      'المكلف بالتحرير': 'محمد علي',
      'تقييم إمكانية البث': 'جيد',
      'تقييم المادة': '4',
      'يوجد ماركات': 'لا',
      'يوجد ماركات محتوى': 'نعم',
      'مصدر التحميل': 'أرشيف الشيخ الألباني',
      'رابط التحميل': 'https://archive.org/details/alalbani-234',
      'رابط المصدر': 'https://dawatona.com/tape-234',
      'رابط الخام': 'https://drive.google.com/raw/234',
      'رابط الجاهز': 'https://drive.google.com/ready/234',
      'نص التفريغ': 'بسم الله الرحمن الرحيم...'
    }];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'قالب_الاستيراد');
    XLSX.writeFile(wb, 'قالب_استيراد_الأشرطة.xlsx');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">استيراد البيانات من Excel</h2>
                <p className="text-sm text-gray-600">استيراد عدة أشرطة دفعة واحدة من ملف Excel</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 max-h-[calc(90vh-120px)] overflow-y-auto">
          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-medium text-blue-900 mb-2">تعليمات الاستيراد</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• يجب أن يحتوي الملف على الأعمدة المطلوبة: رقم الشريط، الطول الزمني، التصنيف، جودة الصوت</li>
                  <li>• استخدم الفاصلة (,) لفصل القيم المتعددة في الأعمدة مثل أنواع الأسئلة</li>
                  <li>• تنسيق الطول الزمني: HH:MM أو HH:MM:SS</li>
                  <li>• استخدم "نعم" أو "لا" للحقول المنطقية</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Template Download */}
          <div className="mb-6">
            <button
              onClick={downloadTemplate}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              تحميل قالب Excel
            </button>
          </div>

          {/* File Upload */}
          <div className="mb-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
              />
              
              {!file ? (
                <div>
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900 mb-2">اختر ملف Excel</p>
                  <p className="text-gray-600 mb-4">أو اسحب الملف هنا</p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    اختيار ملف
                  </button>
                </div>
              ) : (
                <div>
                  <FileSpreadsheet className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900 mb-2">{file.name}</p>
                  <p className="text-gray-600 mb-4">حجم الملف: {(file.size / 1024).toFixed(1)} KB</p>
                  <div className="flex justify-center gap-3">
                    <button
                      onClick={handlePreview}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      معاينة البيانات
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      تغيير الملف
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Preview Data */}
          {showPreview && previewData.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">معاينة البيانات (أول 5 صفوف)</h3>
              <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {Object.keys(previewData[0]).slice(0, 6).map((key) => (
                        <th key={key} className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {previewData.map((row, index) => (
                      <tr key={index}>
                        {Object.values(row).slice(0, 6).map((value: any, cellIndex) => (
                          <td key={cellIndex} className="px-4 py-2 text-sm text-gray-900">
                            {value?.toString() || '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-red-900 mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                أخطاء التحقق من صحة البيانات ({validationErrors.length})
              </h3>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-h-48 overflow-y-auto">
                {validationErrors.map((error, index) => (
                  <div key={index} className="text-sm text-red-800 mb-1">
                    الصف {error.row}: {error.message} ({error.field})
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Results */}
          {result && (
            <div className="mb-6">
              {result.success ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h3 className="font-medium text-green-900">
                      {result.data ? `جاهز لاستيراد ${result.data.length} شريط` : 'تم الاستيراد بنجاح'}
                    </h3>
                  </div>
                  {result.warnings && (
                    <div className="text-sm text-green-800">
                      {result.warnings.map((warning, index) => (
                        <div key={index}>• {warning}</div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <h3 className="font-medium text-red-900">فشل في معالجة الملف</h3>
                  </div>
                  {result.errors && (
                    <div className="text-sm text-red-800">
                      {result.errors.map((error, index) => (
                        <div key={index}>• {error}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              إلغاء
            </button>
            {result?.success && result.data && (
              <button
                onClick={handleImport}
                disabled={importing}
                className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                {importing ? 'جاري الاستيراد...' : `استيراد ${result.data.length} شريط`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};