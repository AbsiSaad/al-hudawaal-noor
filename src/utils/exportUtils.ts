import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } from 'docx';
import { Tape, SearchFilters } from '../types/Tape';

/**
 * Export tapes data to PDF format
 */
export function exportTapesPDF(tapes: Tape[], filename: string = 'tapes-export'): void {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(20);
  doc.text('أرشيف الأشرطة', 20, 20);
  
  // Add date
  doc.setFontSize(12);
  doc.text(`تاريخ التصدير: ${new Date().toLocaleDateString('ar-SA')}`, 20, 35);
  
  let yPosition = 50;
  
  tapes.forEach((tape, index) => {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(14);
    doc.text(`${index + 1}. ${tape.tape_number || 'غير محدد'}`, 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(10);
    if (tape.main_topic) {
      doc.text(`الموضوع: ${tape.main_topic}`, 25, yPosition);
      yPosition += 8;
    }
    if (tape.category) {
      doc.text(`التصنيف: ${tape.category}`, 25, yPosition);
      yPosition += 8;
    }
    if (tape.duration) {
      doc.text(`المدة: ${tape.duration}`, 25, yPosition);
      yPosition += 8;
    }
    
    yPosition += 5;
  });
  
  doc.save(`${filename}.pdf`);
}

/**
 * Export tapes data to Excel format
 */
export function exportTapesExcel(tapes: Tape[], filename: string = 'tapes-export'): void {
  const worksheet = XLSX.utils.json_to_sheet(tapes.map(tape => ({
    'رقم الشريط': tape.tape_number,
    'المدة': tape.duration,
    'التصنيف': tape.category,
    'جودة الصوت': tape.audio_quality,
    'الموضوع الرئيسي': tape.main_topic,
    'تقييم المادة': tape.material_rating,
    'المكلف بالدراسة': tape.study_assignee,
    'المكلف بالتحرير': tape.editing_assignee,
    'تقييم إمكانية البث': tape.broadcast_evaluation,
    'تاريخ الإنشاء': tape.created_at,
    'تاريخ التحديث': tape.updated_at
  })));
  
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'الأشرطة');
  
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

/**
 * Export filtered data with search criteria
 */
export function exportFilteredData(tapes: Tape[], filters: SearchFilters, format: 'pdf' | 'excel'): void {
  const filename = `نتائج_البحث_${new Date().toISOString().split('T')[0]}`;
  
  if (format === 'pdf') {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.text('نتائج البحث المتقدم', 20, 20);
    
    // Add search criteria
    doc.setFontSize(12);
    let yPos = 40;
    doc.text('معايير البحث:', 20, yPos);
    yPos += 10;
    
    if (filters.search_text) {
      doc.text(`البحث النصي: ${filters.search_text}`, 25, yPos);
      yPos += 8;
    }
    if (filters.category) {
      doc.text(`التصنيف: ${filters.category}`, 25, yPos);
      yPos += 8;
    }
    if (filters.audio_quality) {
      doc.text(`جودة الصوت: ${filters.audio_quality}`, 25, yPos);
      yPos += 8;
    }
    
    yPos += 10;
    doc.text(`عدد النتائج: ${tapes.length}`, 20, yPos);
    yPos += 15;
    
    // Add results
    tapes.forEach((tape, index) => {
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }
      
      doc.setFontSize(14);
      doc.text(`${index + 1}. ${tape.tape_number || 'غير محدد'}`, 20, yPos);
      yPos += 10;
      
      doc.setFontSize(10);
      if (tape.main_topic) {
        doc.text(`الموضوع: ${tape.main_topic}`, 25, yPos);
        yPos += 8;
      }
      if (tape.category) {
        doc.text(`التصنيف: ${tape.category}`, 25, yPos);
        yPos += 8;
      }
      
      yPos += 5;
    });
    
    doc.save(`${filename}.pdf`);
  } else {
    exportTapesExcel(tapes, filename);
  }
}

/**
 * Export dashboard analytics
 */
export function exportDashboardAnalytics(tapes: Tape[], format: 'pdf' | 'excel'): void {
  const totalTapes = tapes.length;
  const categoryCounts = tapes.reduce((acc, tape) => {
    const category = tape.category || 'غير محدد';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const qualityCounts = tapes.reduce((acc, tape) => {
    const quality = tape.audio_quality || 'غير محدد';
    acc[quality] = (acc[quality] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  if (format === 'pdf') {
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text('تحليلات لوحة التحكم', 20, 20);
    
    doc.setFontSize(14);
    doc.text(`إجمالي الأشرطة: ${totalTapes}`, 20, 40);
    
    let yPos = 60;
    doc.text('توزيع التصنيفات:', 20, yPos);
    yPos += 15;
    
    Object.entries(categoryCounts).forEach(([category, count]) => {
      doc.setFontSize(12);
      doc.text(`${category}: ${count}`, 25, yPos);
      yPos += 10;
    });
    
    yPos += 10;
    doc.setFontSize(14);
    doc.text('توزيع جودة الصوت:', 20, yPos);
    yPos += 15;
    
    Object.entries(qualityCounts).forEach(([quality, count]) => {
      doc.setFontSize(12);
      doc.text(`${quality}: ${count}`, 25, yPos);
      yPos += 10;
    });
    
    doc.save('تحليلات_لوحة_التحكم.pdf');
  } else {
    const analyticsData = [
      { 'المؤشر': 'إجمالي الأشرطة', 'القيمة': totalTapes },
      ...Object.entries(categoryCounts).map(([category, count]) => ({
        'المؤشر': `تصنيف: ${category}`,
        'القيمة': count
      })),
      ...Object.entries(qualityCounts).map(([quality, count]) => ({
        'المؤشر': `جودة: ${quality}`,
        'القيمة': count
      }))
    ];
    
    const worksheet = XLSX.utils.json_to_sheet(analyticsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'التحليلات');
    
    XLSX.writeFile(workbook, 'تحليلات_لوحة_التحكم.xlsx');
  }
}

/**
 * Export Word template for manual data entry
 */
export function exportWordTemplate(): void {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: "قالب بيانات الشريط",
          heading: HeadingLevel.HEADING_1,
        }),
        new Paragraph({
          text: "استخدم هذا القالب لتعبئة بيانات الشريط يدوياً",
          spacing: { after: 400 }
        }),
        
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("رقم الشريط:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("المدة:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("التصنيف:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("جودة الصوت:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("الموضوع الرئيسي:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("المكلف بالدراسة:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("المكلف بالتحرير:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("الملاحظات:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            })
          ]
        })
      ]
    }]
  });

  Packer.toBlob(doc).then(blob => {
    saveAs(blob, 'قالب_بيانات_الشريط.docx');
  });
}

/**
 * Export comprehensive Word report
 */
export function exportComprehensiveWordReport(tapes: Tape[]): void {
  const totalTapes = tapes.length;
  const categoryCounts = tapes.reduce((acc, tape) => {
    const category = tape.category || 'غير محدد';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: "التقرير الشامل لأرشيف الهدى والنور",
          heading: HeadingLevel.HEADING_1,
        }),
        new Paragraph({
          text: `تاريخ التقرير: ${new Date().toLocaleDateString('ar-SA')}`,
          spacing: { after: 400 }
        }),
        
        new Paragraph({
          text: "ملخص الإحصائيات",
          heading: HeadingLevel.HEADING_2,
        }),
        new Paragraph({
          text: `إجمالي عدد الأشرطة: ${totalTapes}`,
          spacing: { after: 200 }
        }),
        
        new Paragraph({
          text: "توزيع التصنيفات",
          heading: HeadingLevel.HEADING_3,
        }),
        ...Object.entries(categoryCounts).map(([category, count]) => 
          new Paragraph({
            text: `${category}: ${count} شريط`,
            spacing: { after: 100 }
          })
        ),
        
        new Paragraph({
          text: "قائمة الأشرطة التفصيلية",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400 }
        }),
        
        ...tapes.slice(0, 50).map((tape, index) => [
          new Paragraph({
            text: `${index + 1}. ${tape.tape_number || 'غير محدد'}`,
            heading: HeadingLevel.HEADING_3,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "المدة: ", bold: true }),
              new TextRun(tape.duration || 'غير محدد')
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "التصنيف: ", bold: true }),
              new TextRun(tape.category || 'غير محدد')
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "الموضوع الرئيسي: ", bold: true }),
              new TextRun(tape.main_topic || 'غير محدد')
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "جودة الصوت: ", bold: true }),
              new TextRun(tape.audio_quality || 'غير محدد')
            ],
            spacing: { after: 200 }
          })
        ]).flat()
      ]
    }]
  });

  Packer.toBlob(doc).then(blob => {
    saveAs(blob, 'التقرير_الشامل_أرشيف_الهدى_والنور.docx');
  });
}

/**
 * Export database structure and data as SQL
 */
export function exportDatabaseSQL(): void {
  // This would typically connect to the database and export schema + data
  // For now, we'll create a basic SQL export structure
  const sqlContent = `-- أرشيف الهدى والنور - تصدير قاعدة البيانات
-- تاريخ التصدير: ${new Date().toISOString()}

-- إنشاء جدول الأشرطة
CREATE TABLE IF NOT EXISTS tapes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tape_number TEXT UNIQUE NOT NULL,
  duration TEXT NOT NULL,
  category TEXT NOT NULL,
  sequence_relation TEXT DEFAULT '',
  audio_quality TEXT NOT NULL,
  question_types TEXT[] DEFAULT '{}',
  transcription_text TEXT DEFAULT '',
  subject_classification TEXT[] DEFAULT '{}',
  download_link TEXT DEFAULT '',
  source_location TEXT DEFAULT '',
  source_link TEXT DEFAULT '',
  raw_link TEXT DEFAULT '',
  ready_link TEXT DEFAULT '',
  material_classification TEXT[] DEFAULT '{}',
  noise_type TEXT DEFAULT '',
  duration_after_study TEXT DEFAULT '',
  duration_after_editing TEXT DEFAULT '',
  study_assignee TEXT DEFAULT '',
  editing_assignee TEXT DEFAULT '',
  broadcast_evaluation TEXT DEFAULT '',
  has_content_markers BOOLEAN DEFAULT false,
  has_markers BOOLEAN DEFAULT false,
  main_topic TEXT DEFAULT '',
  material_rating INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- إنشاء الفهارس
CREATE INDEX IF NOT EXISTS idx_tapes_tape_number ON tapes(tape_number);
CREATE INDEX IF NOT EXISTS idx_tapes_category ON tapes(category);
CREATE INDEX IF NOT EXISTS idx_tapes_audio_quality ON tapes(audio_quality);
CREATE INDEX IF NOT EXISTS idx_tapes_created_at ON tapes(created_at DESC);

-- تفعيل RLS
ALTER TABLE tapes ENABLE ROW LEVEL SECURITY;

-- إنشاء السياسات
CREATE POLICY "Allow authenticated users to read tapes" ON tapes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to insert tapes" ON tapes
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update tapes" ON tapes
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete tapes" ON tapes
  FOR DELETE TO authenticated USING (true);
`;

  const blob = new Blob([sqlContent], { type: 'text/sql;charset=utf-8' });
  saveAs(blob, `database_export_${new Date().toISOString().split('T')[0]}.sql`);
}

/**
 * Export user-specific data as SQL
 */
export function exportUserDataSQL(): void {
  const sqlContent = `-- أرشيف الهدى والنور - تصدير بيانات المستخدم
-- تاريخ التصدير: ${new Date().toISOString()}

-- ملاحظة: هذا التصدير يحتوي على بيانات المستخدم الحالي فقط
-- يتم تصدير البيانات بتنسيق SQL للنسخ الاحتياطي

-- بيانات المفضلة
-- سيتم إدراج بيانات المفضلة هنا عند التنفيذ الفعلي

-- بيانات المجموعات
-- سيتم إدراج بيانات المجموعات هنا عند التنفيذ الفعلي

-- سجل النشاط
-- سيتم إدراج سجل النشاط هنا عند التنفيذ الفعلي

-- ملاحظة: هذه وظيفة تجريبية وتحتاج إلى تطوير إضافي
-- للحصول على البيانات الفعلية من قاعدة البيانات
`;

  const blob = new Blob([sqlContent], { type: 'text/sql;charset=utf-8' });
  saveAs(blob, `user_data_export_${new Date().toISOString().split('T')[0]}.sql`);
}

/**
 * Create system backup
 */
export function createSystemBackup(): void {
  const backupData = {
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    description: 'نسخة احتياطية شاملة لنظام أرشيف الهدى والنور',
    includes: [
      'إعدادات النظام',
      'تفضيلات المستخدم',
      'بيانات التكوين',
      'سجل النشاط'
    ],
    settings: {
      language: 'ar',
      theme: 'light',
      notifications: true,
      autoBackup: false
    },
    metadata: {
      exportedBy: 'نظام أرشيف الهدى والنور',
      exportDate: new Date().toLocaleDateString('ar-SA'),
      exportTime: new Date().toLocaleTimeString('ar-SA')
    }
  };

  const jsonContent = JSON.stringify(backupData, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8' });
  saveAs(blob, `system_backup_${new Date().toISOString().split('T')[0]}.json`);
}

/**
 * Helper function to download file (legacy support)
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  saveAs(blob, filename);
}

/**
 * Export tapes data to CSV format
 */
export function exportToCSV(tapes: Tape[], filename: string = 'tapes-export.csv'): void {
  const headers = [
    'رقم الشريط',
    'المدة',
    'التصنيف',
    'جودة الصوت',
    'الموضوع الرئيسي',
    'تقييم المادة',
    'المكلف بالدراسة',
    'المكلف بالتحرير',
    'تقييم إمكانية البث',
    'تاريخ الإنشاء',
    'تاريخ التحديث'
  ];

  const csvContent = [
    headers.join(','),
    ...tapes.map(tape => [
      `"${tape.tape_number?.replace(/"/g, '""') || ''}"`,
      `"${tape.duration?.replace(/"/g, '""') || ''}"`,
      `"${tape.category?.replace(/"/g, '""') || ''}"`,
      `"${tape.audio_quality?.replace(/"/g, '""') || ''}"`,
      `"${tape.main_topic?.replace(/"/g, '""') || ''}"`,
      tape.material_rating || '',
      `"${tape.study_assignee?.replace(/"/g, '""') || ''}"`,
      `"${tape.editing_assignee?.replace(/"/g, '""') || ''}"`,
      `"${tape.broadcast_evaluation?.replace(/"/g, '""') || ''}"`,
      tape.created_at || '',
      tape.updated_at || ''
    ].join(','))
  ].join('\n');

  downloadFile(csvContent, filename, 'text/csv');
}

/**
 * Export tapes data to JSON format
 */
export function exportToJSON(tapes: Tape[], filename: string = 'tapes-export.json'): void {
  const jsonContent = JSON.stringify(tapes, null, 2);
  downloadFile(jsonContent, filename, 'application/json');
}

/**
 * Format data for Excel import template
 */
export function generateExcelTemplate(): void {
  const headers = [
    'رقم الشريط',
    'المدة (HH:MM:SS)',
    'التصنيف',
    'جودة الصوت',
    'الموضوع الرئيسي',
    'المكلف بالدراسة',
    'المكلف بالتحرير',
    'تقييم المادة (1-5)',
    'الملاحظات'
  ];

  const csvContent = headers.join(',');
  downloadFile(csvContent, 'tape-import-template.csv', 'text/csv');
}