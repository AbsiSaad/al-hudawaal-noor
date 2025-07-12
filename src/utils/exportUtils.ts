import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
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
    if (tape.title) {
      doc.text(`العنوان: ${tape.title}`, 25, yPosition);
      yPosition += 8;
    }
    if (tape.description) {
      doc.text(`الوصف: ${tape.description}`, 25, yPosition);
      yPosition += 8;
    }
    if (tape.date_recorded) {
      doc.text(`تاريخ التسجيل: ${tape.date_recorded}`, 25, yPosition);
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
    'العنوان': tape.title,
    'الوصف': tape.description,
    'تاريخ التسجيل': tape.date_recorded,
    'المدة': tape.duration,
    'الجودة': tape.quality,
    'الموضوع': tape.topic,
    'الكلمات المفتاحية': tape.keywords,
    'الملاحظات': tape.notes,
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
    
    if (filters.search) {
      doc.text(`البحث النصي: ${filters.search}`, 25, yPos);
      yPos += 8;
    }
    if (filters.topic) {
      doc.text(`الموضوع: ${filters.topic}`, 25, yPos);
      yPos += 8;
    }
    if (filters.quality) {
      doc.text(`الجودة: ${filters.quality}`, 25, yPos);
      yPos += 8;
    }
    if (filters.dateFrom || filters.dateTo) {
      doc.text(`الفترة الزمنية: ${filters.dateFrom || 'غير محدد'} - ${filters.dateTo || 'غير محدد'}`, 25, yPos);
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
      if (tape.title) {
        doc.text(`العنوان: ${tape.title}`, 25, yPos);
        yPos += 8;
      }
      if (tape.topic) {
        doc.text(`الموضوع: ${tape.topic}`, 25, yPos);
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
  const topicCounts = tapes.reduce((acc, tape) => {
    const topic = tape.topic || 'غير محدد';
    acc[topic] = (acc[topic] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const qualityCounts = tapes.reduce((acc, tape) => {
    const quality = tape.quality || 'غير محدد';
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
    doc.text('توزيع المواضيع:', 20, yPos);
    yPos += 15;
    
    Object.entries(topicCounts).forEach(([topic, count]) => {
      doc.setFontSize(12);
      doc.text(`${topic}: ${count}`, 25, yPos);
      yPos += 10;
    });
    
    yPos += 10;
    doc.setFontSize(14);
    doc.text('توزيع الجودة:', 20, yPos);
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
      ...Object.entries(topicCounts).map(([topic, count]) => ({
        'المؤشر': `موضوع: ${topic}`,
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
                new TableCell({ children: [new Paragraph("العنوان:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("الوصف:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("تاريخ التسجيل:")] }),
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
                new TableCell({ children: [new Paragraph("الجودة:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("الموضوع:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("الكلمات المفتاحية:")] }),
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
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'قالب_بيانات_الشريط.docx';
    link.click();
    URL.revokeObjectURL(url);
  });
}

/**
 * Export comprehensive Word report
 */
export function exportComprehensiveWordReport(tapes: Tape[]): void {
  const totalTapes = tapes.length;
  const topicCounts = tapes.reduce((acc, tape) => {
    const topic = tape.topic || 'غير محدد';
    acc[topic] = (acc[topic] || 0) + 1;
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
          text: "توزيع المواضيع",
          heading: HeadingLevel.HEADING_3,
        }),
        ...Object.entries(topicCounts).map(([topic, count]) => 
          new Paragraph({
            text: `${topic}: ${count} شريط`,
            spacing: { after: 100 }
          })
        ),
        
        new Paragraph({
          text: "قائمة الأشرطة التفصيلية",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400 }
        }),
        
        ...tapes.map((tape, index) => [
          new Paragraph({
            text: `${index + 1}. ${tape.tape_number || 'غير محدد'}`,
            heading: HeadingLevel.HEADING_3,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "العنوان: ", bold: true }),
              new TextRun(tape.title || 'غير محدد')
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "الوصف: ", bold: true }),
              new TextRun(tape.description || 'غير محدد')
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "الموضوع: ", bold: true }),
              new TextRun(tape.topic || 'غير محدد')
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "تاريخ التسجيل: ", bold: true }),
              new TextRun(tape.date_recorded || 'غير محدد')
            ],
            spacing: { after: 200 }
          })
        ]).flat()
      ]
    }]
  });

  Packer.toBlob(doc).then(blob => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'التقرير_الشامل_أرشيف_الهدى_والنور.docx';
    link.click();
    URL.revokeObjectURL(url);
  });
}

/**
 * Export tapes data to CSV format
 */
export function exportToCSV(tapes: Tape[], filename: string = 'tapes-export.csv'): void {
  const headers = [
    'ID',
    'Title',
    'Artist',
    'Album',
    'Year',
    'Genre',
    'Format',
    'Condition',
    'Location',
    'Notes',
    'Purchase Date',
    'Purchase Price',
    'Current Value',
    'Created At',
    'Updated At'
  ];

  const csvContent = [
    headers.join(','),
    ...tapes.map(tape => [
      tape.id,
      `"${tape.title?.replace(/"/g, '""') || ''}"`,
      `"${tape.artist?.replace(/"/g, '""') || ''}"`,
      `"${tape.album?.replace(/"/g, '""') || ''}"`,
      tape.year || '',
      `"${tape.genre?.replace(/"/g, '""') || ''}"`,
      `"${tape.format?.replace(/"/g, '""') || ''}"`,
      `"${tape.condition?.replace(/"/g, '""') || ''}"`,
      `"${tape.location?.replace(/"/g, '""') || ''}"`,
      `"${tape.notes?.replace(/"/g, '""') || ''}"`,
      tape.purchase_date || '',
      tape.purchase_price || '',
      tape.current_value || '',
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
 * Helper function to trigger file download
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Format data for Excel import template
 */
export function generateExcelTemplate(): void {
  const headers = [
    'Title',
    'Artist', 
    'Album',
    'Year',
    'Genre',
    'Format',
    'Condition',
    'Location',
    'Notes',
    'Purchase Date (YYYY-MM-DD)',
    'Purchase Price',
    'Current Value'
  ];

  const csvContent = headers.join(',');
  downloadFile(csvContent, 'tape-import-template.csv', 'text/csv');
}