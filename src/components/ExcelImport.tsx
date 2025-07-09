import React, { useState, useRef, useCallback } from 'react';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, X, Download, Info, Eye, Trash2, RefreshCw, FileCheck, AlertTriangle } from 'lucide-react';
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
  totalRows?: number;
  validRows?: number;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

interface ImportStats {
  totalRows: number;
  validRows: number;
  errorRows: number;
  warningRows: number;
}

export const ExcelImport: React.FC<ExcelImportProps> = ({ onImport, onClose }) => {
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [stats, setStats] = useState<ImportStats | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'preview' | 'validation' | 'import'>('upload');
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

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setValidationErrors([]);
      setShowPreview(false);
      setPreviewData([]);
      setStats(null);
      setActiveTab('upload');
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = Array.from(e.dataTransfer.files);
    const excelFile = files.find(file => 
      file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      file.type === 'application/vnd.ms-excel' ||
      file.name.endsWith('.xlsx') ||
      file.name.endsWith('.xls')
    );
    
    if (excelFile) {
      setFile(excelFile);
      setResult(null);
      setValidationErrors([]);
      setShowPreview(false);
      setPreviewData([]);
      setStats(null);
      setActiveTab('upload');
    }
  }, []);

  const validateRow = (row: any, rowIndex: number): ValidationError[] => {
    const errors: ValidationError[] = [];

    // Check required fields
    requiredColumns.forEach(column => {
      if (!row[column] || row[column].toString().trim() === '') {
        errors.push({
          row: rowIndex + 2,
          field: column,
          message: `الحقل "${column}" مطلوب`,
          severity: 'error'
        });
      }
    });

    // Validate category
    if (row['التصنيف'] && !Object.values(Category).includes(row['التصنيف'])) {
      errors.push({
        row: rowIndex + 2,
        field: 'التصنيف',
        message: `قيمة غير صحيحة للتصنيف: ${row['التصنيف']}. القيم المسموحة: ${Object.values(Category).join(', ')}`,
        severity: 'error'
      });
    }

    // Validate audio quality
    if (row['جودة الصوت'] && !Object.values(AudioQuality).includes(row['جودة الصوت'])) {
      errors.push({
        row: rowIndex + 2,
        field: 'جودة الصوت',
        message: `قيمة غير صحيحة لجودة الصوت: ${row['جودة الصوت']}. القيم المسموحة: ${Object.values(AudioQuality).join(', ')}`,
        severity: 'error'
      });
    }

    // Validate duration format
    if (row['الطول الزمني']) {
      const durationRegex = /^\d{1,2}:\d{2}(:\d{2})?$/;
      if (!durationRegex.test(row['الطول الزمني'])) {
        errors.push({
          row: rowIndex + 2,
          field: 'الطول الزمني',
          message: `تنسيق غير صحيح للطول الزمني. استخدم تنسيق HH:MM أو HH:MM:SS`,
          severity: 'error'
        });
      }
    }

    // Validate noise type
    if (row['نوع الشوشرة'] && row['نوع الشوشرة'] !== '' && !Object.values(NoiseType).includes(row['نوع الشوشرة'])) {
      errors.push({
        row: rowIndex + 2,
        field: 'نوع الشوشرة',
        message: `قيمة غير صحيحة لنوع الشوشرة: ${row['نوع الشوشرة']}. القيم المسموحة: ${Object.values(NoiseType).join(', ')}`,
        severity: 'warning'
      });
    }

    // Validate broadcast evaluation
    if (row['تقييم إمكانية البث'] && row['تقييم إمكانية البث'] !== '' && !Object.values(BroadcastEvaluation).includes(row['تقييم إمكانية البث'])) {
      errors.push({
        row: rowIndex + 2,
        field: 'تقييم إمكانية البث',
        message: `قيمة غير صحيحة لتقييم إمكانية البث: ${row['تقييم إمكانية البث']}. القيم المسموحة: ${Object.values(BroadcastEvaluation).join(', ')}`,
        severity: 'warning'
      });
    }

    // Validate material rating
    if (row['تقييم المادة'] && row['تقييم المادة'] !== '') {
      const rating = parseInt(row['تقييم المادة']);
      if (isNaN(rating) || rating < 0 || rating > 5) {
        errors.push({
          row: rowIndex + 2,
          field: 'تقييم المادة',
          message: `تقييم المادة يجب أن يكون رقم من 0 إلى 5`,
          severity: 'error'
        });
      }
    }

    // Validate URLs
    const urlFields = ['رابط التحميل', 'رابط المصدر', 'رابط الخام', 'رابط الجاهز'];
    urlFields.forEach(field => {
      if (row[field] && row[field] !== '') {
        try {
          new URL(row[field]);
        } catch {
          errors.push({
            row: rowIndex + 2,
            field,
            message: `تنسيق غير صحيح للرابط`,
            severity: 'warning'
          });
        }
      }
    });

    return errors;
  };

  const parseExcelData = async (data: any[]): Promise<ImportResult> => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const validationErrors: ValidationError[] = [];
    const tapes: Omit<Tape, 'id' | 'created_at' | 'updated_at'>[] = [];

    // Check if required columns exist
    const firstRow = data[0];
    const missingColumns = requiredColumns.filter(col => !(col in firstRow));
    if (missingColumns.length > 0) {
      errors.push(`الأعمدة المطلوبة التالية مفقودة: ${missingColumns.join(', ')}`);
      return { success: false, errors, totalRows: data.length, validRows: 0 };
    }

    let validRowCount = 0;
    let errorRowCount = 0;
    let warningRowCount = 0;

    for (let index = 0; index < data.length; index++) {
      const row = data[index];
      const rowErrors = validateRow(row, index);
      validationErrors.push(...rowErrors);

      const hasErrors = rowErrors.some(e => e.severity === 'error');
      const hasWarnings = rowErrors.some(e => e.severity === 'warning');

      if (hasErrors) {
        errorRowCount++;
      } else {
        validRowCount++;
        if (hasWarnings) {
          warningRowCount++;
        }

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
          errorRowCount++;
          validRowCount--;
        }
      }
    }

    setValidationErrors(validationErrors);
    setStats({
      totalRows: data.length,
      validRows: validRowCount,
      errorRows: errorRowCount,
      warningRows: warningRowCount
    });

    if (validRowCount === 0) {
      errors.push('لم يتم العثور على بيانات صحيحة للاستيراد');
    }

    if (warningRowCount > 0) {
      warnings.push(`${warningRowCount} صف يحتوي على تحذيرات ولكن سيتم استيراده`);
    }

    return {
      success: validRowCount > 0,
      data: tapes,
      errors: errors.length > 0 ? errors : undefined,
      warnings: warnings.length > 0 ? warnings : undefined,
      totalRows: data.length,
      validRows: validRowCount
    };
  };

  const handleProcessFile = async () => {
    if (!file) return;

    setProcessing(true);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      setPreviewData(jsonData.slice(0, 10)); // Show first 10 rows for preview
      setShowPreview(true);

      // Run validation
      const result = await parseExcelData(jsonData);
      setResult(result);
      
      if (result.success) {
        setActiveTab('preview');
      } else {
        setActiveTab('validation');
      }
    } catch (error) {
      setResult({
        success: false,
        errors: [`خطأ في قراءة الملف: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`],
        totalRows: 0,
        validRows: 0
      });
      setActiveTab('validation');
    } finally {
      setProcessing(false);
    }
  };

  const handleImport = async () => {
    if (!result?.data) return;

    setImporting(true);
    setActiveTab('import');
    
    try {
      await onImport(result.data);
    } catch (error) {
      setResult({
        ...result,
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

  const resetImport = () => {
    setFile(null);
    setResult(null);
    setValidationErrors([]);
    setShowPreview(false);
    setPreviewData([]);
    setStats(null);
    setActiveTab('upload');
  };

  const tabs = [
    { id: 'upload', label: 'رفع الملف', icon: Upload, disabled: false },
    { id: 'preview', label: 'معاينة البيانات', icon: Eye, disabled: !showPreview },
    { id: 'validation', label: 'التحقق من الصحة', icon: AlertTriangle, disabled: validationErrors.length === 0 },
    { id: 'import', label: 'الاستيراد', icon: FileCheck, disabled: !result?.success }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-[90vh] overflow-hidden animate-bounce-in">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-emerald-50 to-blue-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-100 rounded-xl hover-rotate">
                <FileSpreadsheet className="w-7 h-7 text-emerald-600 animate-pulse-soft" />
              </div>
              <div>
                <h2 className="text-2xl font-bold gradient-text">استيراد البيانات من Excel</h2>
                <p className="text-sm text-slate-600 animate-fade-in">استيراد عدة أشرطة دفعة واحدة من ملف Excel</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {file && (
                <button
                  onClick={resetImport}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover-scale"
                  title="إعادة تعيين"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 hover-scale"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 bg-gray-50">
          <div className="flex">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => !tab.disabled && setActiveTab(tab.id as any)}
                  disabled={tab.disabled}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all duration-200 border-b-2 hover-lift ${
                    activeTab === tab.id
                      ? 'border-emerald-500 text-emerald-600 bg-white animate-glow'
                      : tab.disabled
                      ? 'border-transparent text-gray-400 cursor-not-allowed'
                      : 'border-transparent text-gray-600 hover:text-emerald-600 hover:bg-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${activeTab === tab.id ? 'animate-pulse-soft' : ''}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto p-6">
            {/* Upload Tab */}
            {activeTab === 'upload' && (
              <div className="space-y-6 animate-fade-in-up">
                {/* Instructions */}
                <div className="glass-effect rounded-xl p-6 border border-blue-200 hover-lift">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-blue-100 rounded-lg hover-rotate">
                      <Info className="w-6 h-6 text-blue-600 animate-pulse-soft" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-blue-900 mb-3 gradient-text-blue">تعليمات الاستيراد</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
                        <div>
                          <h4 className="font-medium mb-2">الأعمدة المطلوبة:</h4>
                          <ul className="space-y-1">
                            {requiredColumns.map(col => (
                              <li key={col} className="flex items-center gap-2">
                                <CheckCircle className="w-3 h-3 text-emerald-600" />
                                {col}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">ملاحظات مهمة:</h4>
                          <ul className="space-y-1">
                            <li>• استخدم الفاصلة (,) لفصل القيم المتعددة</li>
                            <li>• تنسيق الطول الزمني: HH:MM أو HH:MM:SS</li>
                            <li>• استخدم "نعم" أو "لا" للحقول المنطقية</li>
                            <li>• تأكد من صحة الروابط</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Template Download */}
                <div className="flex justify-center">
                  <button
                    onClick={downloadTemplate}
                    className="flex items-center gap-3 px-6 py-3 bg-blue-gradient text-white rounded-xl hover:shadow-blue transition-all duration-300 hover-lift"
                  >
                    <Download className="w-5 h-5" />
                    تحميل قالب Excel
                  </button>
                </div>

                {/* File Upload */}
                <div className="relative">
                  <div 
                    className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center transition-all duration-300 hover:border-emerald-400 hover:bg-emerald-50/30"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    
                    {!file ? (
                      <div className="animate-fade-in-up">
                        <div className="p-4 bg-emerald-100 rounded-full w-20 h-20 mx-auto mb-6 hover-rotate">
                          <Upload className="w-12 h-12 text-emerald-600 animate-float" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-3">اختر ملف Excel أو اسحبه هنا</h3>
                        <p className="text-gray-600 mb-6">يدعم ملفات .xlsx و .xls</p>
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="px-8 py-3 bg-emerald-gradient text-white rounded-xl hover:shadow-emerald transition-all duration-300 hover-lift"
                        >
                          اختيار ملف
                        </button>
                      </div>
                    ) : (
                      <div className="animate-scale-in">
                        <div className="p-4 bg-emerald-100 rounded-full w-20 h-20 mx-auto mb-6 hover-rotate">
                          <FileSpreadsheet className="w-12 h-12 text-emerald-600 animate-heartbeat" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{file.name}</h3>
                        <p className="text-gray-600 mb-6">حجم الملف: {(file.size / 1024).toFixed(1)} KB</p>
                        <div className="flex justify-center gap-4">
                          <button
                            onClick={handleProcessFile}
                            disabled={processing}
                            className="px-6 py-3 bg-emerald-gradient text-white rounded-xl hover:shadow-emerald transition-all duration-300 hover-lift flex items-center gap-2 disabled:opacity-50"
                          >
                            {processing ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                جاري المعالجة...
                              </>
                            ) : (
                              <>
                                <Eye className="w-4 h-4" />
                                معالجة الملف
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="px-6 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-all duration-300 hover-lift"
                          >
                            تغيير الملف
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Preview Tab */}
            {activeTab === 'preview' && showPreview && (
              <div className="space-y-6 animate-fade-in-up">
                {/* Stats Cards */}
                {stats && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="glass-effect p-4 rounded-xl border border-slate-200 hover-lift">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-slate-900">{stats.totalRows}</div>
                        <div className="text-sm text-slate-600">إجمالي الصفوف</div>
                      </div>
                    </div>
                    <div className="glass-effect p-4 rounded-xl border border-emerald-200 hover-lift">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-emerald-600">{stats.validRows}</div>
                        <div className="text-sm text-emerald-700">صفوف صحيحة</div>
                      </div>
                    </div>
                    <div className="glass-effect p-4 rounded-xl border border-amber-200 hover-lift">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-amber-600">{stats.warningRows}</div>
                        <div className="text-sm text-amber-700">تحذيرات</div>
                      </div>
                    </div>
                    <div className="glass-effect p-4 rounded-xl border border-red-200 hover-lift">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">{stats.errorRows}</div>
                        <div className="text-sm text-red-700">أخطاء</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Preview Table */}
                <div className="glass-effect rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-4 bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
                    <h3 className="text-lg font-semibold gradient-text flex items-center gap-2">
                      <Eye className="w-5 h-5 animate-pulse-soft" />
                      معاينة البيانات (أول 10 صفوف)
                    </h3>
                  </div>
                  <div className="overflow-x-auto max-h-96">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          {Object.keys(previewData[0] || {}).slice(0, 8).map((key) => (
                            <th key={key} className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              {key}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {previewData.map((row, index) => (
                          <tr key={index} className="hover:bg-gray-50 transition-colors">
                            {Object.values(row).slice(0, 8).map((value: any, cellIndex) => (
                              <td key={cellIndex} className="px-4 py-3 text-sm text-gray-900 max-w-32 truncate">
                                {value?.toString() || '-'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Validation Tab */}
            {activeTab === 'validation' && (
              <div className="space-y-6 animate-fade-in-up">
                {validationErrors.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-red-900 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 animate-wiggle" />
                        أخطاء وتحذيرات التحقق ({validationErrors.length})
                      </h3>
                      <div className="flex gap-2">
                        <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                          {validationErrors.filter(e => e.severity === 'error').length} خطأ
                        </span>
                        <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm">
                          {validationErrors.filter(e => e.severity === 'warning').length} تحذير
                        </span>
                      </div>
                    </div>
                    
                    <div className="glass-effect rounded-xl border border-red-200 max-h-96 overflow-y-auto">
                      <div className="divide-y divide-gray-200">
                        {validationErrors.map((error, index) => (
                          <div key={index} className={`p-4 flex items-start gap-3 hover:bg-gray-50 transition-colors ${
                            error.severity === 'error' ? 'border-r-4 border-red-500' : 'border-r-4 border-amber-500'
                          }`}>
                            {error.severity === 'error' ? (
                              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 animate-wiggle" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 animate-pulse-soft" />
                            )}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className={`text-sm font-medium ${
                                  error.severity === 'error' ? 'text-red-900' : 'text-amber-900'
                                }`}>
                                  الصف {error.row}
                                </span>
                                <span className="text-xs text-gray-500">({error.field})</span>
                              </div>
                              <p className={`text-sm ${
                                error.severity === 'error' ? 'text-red-800' : 'text-amber-800'
                              }`}>
                                {error.message}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {result && (
                  <div className="space-y-4">
                    {result.success ? (
                      <div className="glass-effect border border-emerald-200 rounded-xl p-6 bg-gradient-to-r from-emerald-50 to-green-50">
                        <div className="flex items-center gap-3 mb-3">
                          <CheckCircle className="w-6 h-6 text-emerald-600 animate-bounce-in" />
                          <h3 className="font-semibold text-emerald-900">
                            جاهز لاستيراد {result.validRows} شريط من أصل {result.totalRows}
                          </h3>
                        </div>
                        {result.warnings && (
                          <div className="text-sm text-emerald-800 space-y-1">
                            {result.warnings.map((warning, index) => (
                              <div key={index} className="flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-amber-500" />
                                {warning}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="glass-effect border border-red-200 rounded-xl p-6 bg-gradient-to-r from-red-50 to-orange-50">
                        <div className="flex items-center gap-3 mb-3">
                          <AlertCircle className="w-6 h-6 text-red-600 animate-wiggle" />
                          <h3 className="font-semibold text-red-900">فشل في معالجة الملف</h3>
                        </div>
                        {result.errors && (
                          <div className="text-sm text-red-800 space-y-1">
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
            )}

            {/* Import Tab */}
            {activeTab === 'import' && (
              <div className="space-y-6 animate-fade-in-up">
                <div className="text-center">
                  <div className="p-6 bg-emerald-100 rounded-full w-24 h-24 mx-auto mb-6 hover-rotate">
                    <FileCheck className="w-12 h-12 text-emerald-600 animate-heartbeat" />
                  </div>
                  <h3 className="text-2xl font-bold gradient-text mb-4">
                    {importing ? 'جاري الاستيراد...' : 'جاهز للاستيراد'}
                  </h3>
                  {result?.validRows && (
                    <p className="text-gray-600 mb-8">
                      سيتم استيراد {result.validRows} شريط إلى قاعدة البيانات
                    </p>
                  )}
                  
                  {importing && (
                    <div className="flex justify-center mb-8">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-200 border-t-emerald-600"></div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-slate-50">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              {stats && (
                <div className="text-sm text-gray-600">
                  {stats.validRows} من {stats.totalRows} صف صحيح
                </div>
              )}
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200 hover-lift"
              >
                إلغاء
              </button>
              
              {activeTab === 'preview' && validationErrors.some(e => e.severity === 'error') && (
                <button
                  onClick={() => setActiveTab('validation')}
                  className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-all duration-200 hover-lift flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4" />
                  عرض الأخطاء
                </button>
              )}
              
              {result?.success && result.data && activeTab !== 'import' && (
                <button
                  onClick={handleImport}
                  disabled={importing}
                  className="px-6 py-2 bg-emerald-gradient text-white rounded-lg hover:shadow-emerald transition-all duration-200 hover-lift flex items-center gap-2 disabled:opacity-50"
                >
                  <Upload className="w-4 h-4" />
                  {importing ? 'جاري الاستيراد...' : `استيراد ${result.validRows} شريط`}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};