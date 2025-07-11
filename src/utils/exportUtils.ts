import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Tape } from '../types/Tape';
import { supabase } from '../lib/supabase';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

// Helper function to format Arabic text for PDF
const formatArabicText = (text: string): string => {
  return text || '';
};

// Helper function to format date
const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Helper function to calculate statistics
const calculateStatistics = (tapes: Tape[]) => {
  const totalTapes = tapes.length;
  const totalDuration = tapes.reduce((total, tape) => {
    try {
      const parts = tape.duration.split(':').map(Number);
      if (parts.length === 2) {
        // Format HH:MM
        const [hours, minutes] = parts;
        return total + (hours * 3600) + (minutes * 60);
      } else if (parts.length === 3) {
        // Format HH:MM:SS
        const [hours, minutes, seconds] = parts;
        return total + (hours * 3600) + (minutes * 60) + (seconds || 0);
      }
      return total;
    } catch (error) {
      console.warn(`Invalid duration format: ${tape.duration}`);
      return total;
    }
  }, 0);

  const categoryStats = tapes.reduce((acc, tape) => {
    if (!acc[tape.category]) {
      acc[tape.category] = { count: 0, duration: 0 };
    }
    
    acc[tape.category].count++;
    
    try {
      const parts = tape.duration.split(':').map(Number);
      if (parts.length === 2) {
        // Format HH:MM
        const [hours, minutes] = parts;
        acc[tape.category].duration += (hours * 3600) + (minutes * 60);
      } else if (parts.length === 3) {
        // Format HH:MM:SS
        const [hours, minutes, seconds] = parts;
        acc[tape.category].duration += (hours * 3600) + (minutes * 60) + (seconds || 0);
      }
    } catch (error) {
      console.warn(`Invalid duration format: ${tape.duration}`);
    }
    
    return acc;
  }, {} as Record<string, { count: number; duration: number }>);

  const qualityStats = tapes.reduce((acc, tape) => {
    acc[tape.audio_quality] = (acc[tape.audio_quality] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const ratingStats = tapes.reduce((acc, tape) => {
    if (tape.material_rating > 0) {
      acc[tape.material_rating] = (acc[tape.material_rating] || 0) + 1;
    }
    return acc;
  }, {} as Record<number, number>);

  const processingStats = {
    withStudy: tapes.filter(t => t.duration_after_study).length,
    withEditing: tapes.filter(t => t.duration_after_editing).length,
    withMarkers: tapes.filter(t => t.has_markers).length,
    withContentMarkers: tapes.filter(t => t.has_content_markers).length,
    withBroadcastEval: tapes.filter(t => t.broadcast_evaluation).length
  };

  return {
    totalTapes,
    totalDuration: formatDuration(totalDuration),
    averageDuration: formatDuration(totalDuration / totalTapes),
    categoryStats,
    qualityStats,
    ratingStats,
    processingStats
  };
};

// Helper function to format duration
const formatDuration = (seconds: number): string => {
  if (isNaN(seconds) || seconds < 0) return '00:00:00';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// PDF Export Functions
export const exportTapesPDF = (tapes: Tape[], title: string = 'تقرير الأشرطة') => {
  const doc = new jsPDF('p', 'mm', 'a4');
  
  // Set RTL support and Arabic font
  doc.setR2L(true);
  doc.setLanguage('ar');
  
  // Add title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 105, 20, { align: 'center' });
  
  // Add generation date
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`تاريخ التقرير: ${formatDate(new Date().toISOString())}`, 105, 30, { align: 'center' });
  
  // Statistics section
  const stats = calculateStatistics(tapes);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('الإحصائيات العامة', 20, 45);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  let yPos = 55;
  
  doc.text(`إجمالي الأشرطة: ${stats.totalTapes}`, 20, yPos);
  yPos += 7;
  doc.text(`إجمالي الوقت: ${stats.totalDuration}`, 20, yPos);
  yPos += 7;
  doc.text(`متوسط الطول: ${stats.averageDuration}`, 20, yPos);
  yPos += 10;

  // Category statistics
  doc.setFont('helvetica', 'bold');
  doc.text('توزيع التصنيفات:', 20, yPos);
  yPos += 7;
  doc.setFont('helvetica', 'normal');
  
  Object.entries(stats.categoryStats).forEach(([category, count]) => {
    const percentage = ((count / stats.totalTapes) * 100).toFixed(1);
    doc.text(`${category}: ${count} (${percentage}%)`, 25, yPos);
    yPos += 5;
  });
  
  yPos += 10;

  // Tapes table
  const tableColumns = [
    'رقم الشريط',
    'التصنيف',
    'الطول',
    'جودة الصوت',
    'التقييم',
    'حالة المعالجة',
    'تاريخ الإضافة'
  ];

  const tableRows = tapes.map(tape => [
    formatArabicText(tape.tape_number),
    formatArabicText(tape.category),
    formatArabicText(tape.duration),
    formatArabicText(tape.audio_quality),
    tape.material_rating > 0 ? `${tape.material_rating}/5` : '-',
    getProcessingStatus(tape),
    formatDate(tape.created_at)
  ]);

  doc.autoTable({
    head: [tableColumns],
    body: tableRows,
    startY: yPos,
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 2,
      textColor: [0, 0, 0],
      fillColor: [255, 255, 255]
    },
    headStyles: {
      fillColor: [34, 197, 94],
      textColor: [255, 255, 255],
      fontStyle: 'bold'
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    margin: { top: 10, right: 20, bottom: 20, left: 20 },
    tableWidth: 'auto',
    columnStyles: {
      0: { cellWidth: 20 },
      1: { cellWidth: 25 },
      2: { cellWidth: 20 },
      3: { cellWidth: 25 },
      4: { cellWidth: 15 },
      5: { cellWidth: 30 },
      6: { cellWidth: 25 }
    }
  });

  // Save the PDF
  doc.save(`${title}_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportDetailedReportPDF = (tapes: Tape[]) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  doc.setR2L(true);
  doc.setLanguage('ar');
  
  // Title
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('التقرير التفصيلي لأرشيف الهدى والنور', 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text('للشيخ محمد ناصر الدين الألباني', 105, 30, { align: 'center' });
  
  // Generation info
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`تاريخ التقرير: ${formatDate(new Date().toISOString())}`, 105, 40, { align: 'center' });
  doc.text(`عدد الأشرطة: ${tapes.length}`, 105, 47, { align: 'center' });
  
  let yPos = 60;
  
  // Detailed statistics
  const stats = calculateStatistics(tapes);
  
  // Executive Summary
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('الملخص التنفيذي', 20, yPos);
  yPos += 10;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  const summaryText = [
    `يحتوي الأرشيف على ${stats.totalTapes} شريط صوتي بإجمالي وقت ${stats.totalDuration}`,
    `متوسط طول الشريط الواحد: ${stats.averageDuration}`,
    `عدد الأشرطة المدروسة: ${stats.processingStats.withStudy} (${((stats.processingStats.withStudy / stats.totalTapes) * 100).toFixed(1)}%)`,
    `عدد الأشرطة المحررة: ${stats.processingStats.withEditing} (${((stats.processingStats.withEditing / stats.totalTapes) * 100).toFixed(1)}%)`,
    `عدد الأشرطة المقيمة للبث: ${stats.processingStats.withBroadcastEval} (${((stats.processingStats.withBroadcastEval / stats.totalTapes) * 100).toFixed(1)}%)`
  ];
  
  summaryText.forEach(text => {
    doc.text(text, 25, yPos);
    yPos += 6;
  });
  
  yPos += 10;
  
  // Category Analysis
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('تحليل التصنيفات', 20, yPos);
  yPos += 8;
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  
  Object.entries(stats.categoryStats)
    .sort(([,a], [,b]) => b - a)
    .forEach(([category, count]) => {
      const percentage = ((count / stats.totalTapes) * 100).toFixed(1);
      doc.text(`• ${category}: ${count} شريط (${percentage}%)`, 25, yPos);
      yPos += 5;
    });
  
  yPos += 10;
  
  // Quality Analysis
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('تحليل جودة الصوت', 20, yPos);
  yPos += 8;
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  
  Object.entries(stats.qualityStats)
    .sort(([,a], [,b]) => b - a)
    .forEach(([quality, count]) => {
      const percentage = ((count / stats.totalTapes) * 100).toFixed(1);
      doc.text(`• ${quality}: ${count} شريط (${percentage}%)`, 25, yPos);
      yPos += 5;
    });
  
  // Add new page if needed
  if (yPos > 250) {
    doc.addPage();
    yPos = 20;
  }
  
  yPos += 10;
  
  // Processing Status
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('حالة المعالجة', 20, yPos);
  yPos += 8;
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  
  const processingData = [
    ['الأشرطة المدروسة', stats.processingStats.withStudy],
    ['الأشرطة المحررة', stats.processingStats.withEditing],
    ['الأشرطة بها ماركات', stats.processingStats.withMarkers],
    ['الأشرطة بها ماركات محتوى', stats.processingStats.withContentMarkers],
    ['الأشرطة المقيمة للبث', stats.processingStats.withBroadcastEval]
  ];
  
  processingData.forEach(([label, count]) => {
    const percentage = ((count / stats.totalTapes) * 100).toFixed(1);
    doc.text(`• ${label}: ${count} شريط (${percentage}%)`, 25, yPos);
    yPos += 5;
  });
  
  // Save the PDF
  doc.save(`تقرير_تفصيلي_${new Date().toISOString().split('T')[0]}.pdf`);
};

// Word Template Export Function
export const exportWordTemplate = () => {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: "قالب بيانات الشريط الصوتي",
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER,
        }),
        new Paragraph({
          text: "أرشيف الهدى والنور - للشيخ محمد ناصر الدين الألباني",
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 }
        }),
        
        // General Information Section
        new Paragraph({
          text: "البيانات العامة",
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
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
                new TableCell({ children: [new Paragraph("التصنيف:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("الطول الزمني:")] }),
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
            })
          ]
        }),
        
        // Study Section
        new Paragraph({
          text: "دراسة المادة الصوتية",
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        }),
        
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("المكلف بالدراسة:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("طول المادة بعد الدراسة:")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("تقييم المادة (1-5):")] }),
                new TableCell({ children: [new Paragraph("_________________")] })
              ]
            })
          ]
        }),
        
        // Notes Section
        new Paragraph({
          text: "ملاحظات إضافية",
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        }),
          ],
        }),
        
        // Editing Section
        new Paragraph({
          text: "التحرير الصوتي",
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        }),
        
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("المكلف بالتحرير:")] }),
                new TableCell({ children: [new Paragraph("_________________")] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("طول المادة بعد التحرير:")] }),
                new TableCell({ children: [new Paragraph("_________________")] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("نوع الشوشرة:")] }),
                new TableCell({ children: [new Paragraph("_________________")] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("حالة إزالة الشوشرة:")] }),
                new TableCell({ children: [new Paragraph("_________________")] }),
              ],
            }),
          ],
        }),
        
        // Broadcasting Section
        new Paragraph({
          text: "البث المسموع",
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        }),
        
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("تقييم إمكانية البث:")] }),
                new TableCell({ children: [new Paragraph("_________________")] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("المكلف بالموافقة على البث:")] }),
                new TableCell({ children: [new Paragraph("_________________")] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("موافق للبث:")] }),
                new TableCell({ children: [new Paragraph("☐ نعم  ☐ لا")] }),
              ],
            }),
          ],
        }),
        
        // Footer
        new Paragraph({
          text: `تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}`,
          alignment: AlignmentType.CENTER,
          spacing: { before: 600 }
        }),
      ],
    }],
  });

  Packer.toBlob(doc).then(blob => {
    saveAs(blob, `قالب_بيانات_الشريط_${new Date().toISOString().split('T')[0]}.docx`);
  });
};
        
// Comprehensive Word Report Export Function
export const exportComprehensiveWordReport = (tapes: Tape[]) => {
  const stats = calculateStatistics(tapes);
  
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: "التقرير الشامل لأرشيف الهدى والنور",
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER,
        }),
        new Paragraph({
          text: "للشيخ محمد ناصر الدين الألباني",
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 }
        }),
        new Paragraph({
          text: `تاريخ التقرير: ${new Date().toLocaleDateString('ar-SA')}`,
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 }
        }),
        
        // Executive Summary
        new Paragraph({
          text: "الملخص التنفيذي",
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        }),
        
        new Paragraph({
          children: [
            new TextRun({ text: "إجمالي الأشرطة: ", bold: true }),
            new TextRun({ text: stats.totalTapes.toString() }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "إجمالي الوقت: ", bold: true }),
            new TextRun({ text: stats.totalDuration }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "متوسط طول الشريط: ", bold: true }),
            new TextRun({ text: stats.averageDuration }),
          ],
        }),
        
        // Category Analysis
        new Paragraph({
          text: "تحليل التصنيفات",
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        }),
        
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ text: "التصنيف", alignment: AlignmentType.CENTER })] }),
                new TableCell({ children: [new Paragraph({ text: "العدد", alignment: AlignmentType.CENTER })] }),
                new TableCell({ children: [new Paragraph({ text: "النسبة المئوية", alignment: AlignmentType.CENTER })] }),
              ],
            }),
            ...Object.entries(stats.categoryStats).map(([category, data]) => 
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph(category)] }),
                  new TableCell({ children: [new Paragraph({ text: data.count.toString(), alignment: AlignmentType.CENTER })] }),
                  new TableCell({ children: [new Paragraph({ text: `${((data.count / stats.totalTapes) * 100).toFixed(1)}%`, alignment: AlignmentType.CENTER })] }),
                ],
              })
            ),
          ],
        }),
        
        // Quality Analysis
        new Paragraph({
          text: "تحليل جودة الصوت",
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        }),
        
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ text: "جودة الصوت", alignment: AlignmentType.CENTER })] }),
                new TableCell({ children: [new Paragraph({ text: "العدد", alignment: AlignmentType.CENTER })] }),
                new TableCell({ children: [new Paragraph({ text: "النسبة المئوية", alignment: AlignmentType.CENTER })] }),
              ],
            }),
            ...Object.entries(stats.qualityStats).map(([quality, count]) => 
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph(quality)] }),
                  new TableCell({ children: [new Paragraph({ text: count.toString(), alignment: AlignmentType.CENTER })] }),
                  new TableCell({ children: [new Paragraph({ text: `${((count / stats.totalTapes) * 100).toFixed(1)}%`, alignment: AlignmentType.CENTER })] }),
                ],
              })
            ),
          ],
        }),
        
        // Processing Status
        new Paragraph({
          text: "حالة المعالجة",
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        }),
        
        new Paragraph({
          children: [
            new TextRun({ text: "الأشرطة المدروسة: ", bold: true }),
            new TextRun({ text: `${stats.processingStats.withStudy} (${((stats.processingStats.withStudy / stats.totalTapes) * 100).toFixed(1)}%)` }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "الأشرطة المحررة: ", bold: true }),
            new TextRun({ text: `${stats.processingStats.withEditing} (${((stats.processingStats.withEditing / stats.totalTapes) * 100).toFixed(1)}%)` }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "الأشرطة بها ماركات: ", bold: true }),
            new TextRun({ text: `${stats.processingStats.withMarkers} (${((stats.processingStats.withMarkers / stats.totalTapes) * 100).toFixed(1)}%)` }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "الأشرطة المقيمة للبث: ", bold: true }),
            new TextRun({ text: `${stats.processingStats.withBroadcastEval} (${((stats.processingStats.withBroadcastEval / stats.totalTapes) * 100).toFixed(1)}%)` }),
          ],
        }),
        
        // Footer
        new Paragraph({
          text: "انتهاء التقرير",
          alignment: AlignmentType.CENTER,
          spacing: { before: 600 }
        }),
      ],
    }],
  });

  Packer.toBlob(doc).then(blob => {
    saveAs(blob, `تقرير_شامل_${new Date().toISOString().split('T')[0]}.docx`);
  });
};
        new Paragraph({
// SQL Export Functions
export const exportDatabaseSQL = async () => {
  try {
    // Get all tapes data
    const { data: tapes, error: tapesError } = await supabase
      .from('tapes')
      .select('*')
      .order('created_at', { ascending: true });

    if (tapesError) throw tapesError;

    // Get favorites data
    const { data: favorites, error: favoritesError } = await supabase
      .from('favorites')
      .select('*')
      .order('created_at', { ascending: true });

    if (favoritesError) throw favoritesError;

    // Get collections data
    const { data: collections, error: collectionsError } = await supabase
      .from('favorite_collections')
      .select('*')
      .order('created_at', { ascending: true });

    if (collectionsError) throw collectionsError;

    // Get collection items data
    const { data: collectionItems, error: collectionItemsError } = await supabase
      .from('favorite_collection_items')
      .select('*')
      .order('created_at', { ascending: true });

    if (collectionItemsError) throw collectionItemsError;

    // Generate SQL content
    let sqlContent = `-- نسخة احتياطية لقاعدة بيانات أرشيف الهدى والنور\n`;
    sqlContent += `-- تاريخ الإنشاء: ${new Date().toISOString()}\n`;
    sqlContent += `-- تم إنشاؤها بواسطة نظام التصدير المدمج\n\n`;

    // Add table creation statements
    sqlContent += `-- إنشاء الجداول\n`;
    sqlContent += generateTableCreationSQL();
    sqlContent += `\n`;

    // Add tapes data
    if (tapes && tapes.length > 0) {
      sqlContent += `-- بيانات الأشرطة (${tapes.length} شريط)\n`;
      sqlContent += `INSERT INTO tapes (id, tape_number, duration, category, sequence_relation, audio_quality, question_types, transcription_text, subject_classification, download_link, source_location, source_link, raw_link, ready_link, material_classification, noise_type, duration_after_study, duration_after_editing, study_assignee, editing_assignee, broadcast_evaluation, has_content_markers, has_markers, main_topic, material_rating, created_at, updated_at) VALUES\n`;
      
      const tapeValues = tapes.map(tape => {
        const values = [
          `'${tape.id}'`,
          `'${escapeSQLString(tape.tape_number)}'`,
          `'${escapeSQLString(tape.duration)}'`,
          `'${escapeSQLString(tape.category)}'`,
          tape.sequence_relation ? `'${escapeSQLString(tape.sequence_relation)}'` : 'NULL',
          `'${escapeSQLString(tape.audio_quality
          )
        ]
      }
      )
    }
  }
})}'`,
          `'${JSON.stringify(tape.question_types).replace(/'/g, "''")}'`,
          tape.transcription_text ? `'${escapeSQLString(tape.transcription_text)}'` : 'NULL',
          `'${JSON.stringify(tape.subject_classification).replace(/'/g, "''")}'`,
          tape.download_link ? `'${escapeSQLString(tape.download_link)}'` : 'NULL',
          tape.source_location ? `'${escapeSQLString(tape.source_location)}'` : 'NULL',
          tape.source_link ? `'${escapeSQLString(tape.source_link)}'` : 'NULL',
          tape.raw_link ? `'${escapeSQLString(tape.raw_link)}'` : 'NULL',
          tape.ready_link ? `'${escapeSQLString(tape.ready_link)}'` : 'NULL',
          `'${JSON.stringify(tape.material_classification).replace(/'/g, "''")}'`,
          tape.noise_type ? `'${escapeSQLString(tape.noise_type)}'` : 'NULL',
          tape.duration_after_study ? `'${escapeSQLString(tape.duration_after_study)}'` : 'NULL',
          tape.duration_after_editing ? `'${escapeSQLString(tape.duration_after_editing)}'` : 'NULL',
          tape.study_assignee ? `'${escapeSQLString(tape.study_assignee)}'` : 'NULL',
          tape.editing_assignee ? `'${escapeSQLString(tape.editing_assignee)}'` : 'NULL',
          tape.broadcast_evaluation ? `'${escapeSQLString(tape.broadcast_evaluation)}'` : 'NULL',
          tape.has_content_markers ? 'true' : 'false',
          tape.has_markers ? 'true' : 'false',
          tape.main_topic ? `'${escapeSQLString(tape.main_topic)}'` : 'NULL',
          tape.material_rating.toString(),
          `'${tape.created_at}'`,
          `'${tape.updated_at}'`
        ];
        return `(${values.join(', ')})`;
      });
      
      sqlContent += tapeValues.join(',\n');
      sqlContent += `;\n\n`;
    }

    // Add favorites data
    if (favorites && favorites.length > 0) {
      sqlContent += `-- بيانات المفضلة (${favorites.length} عنصر)\n`;
      sqlContent += `INSERT INTO favorites (id, user_id, tape_id, notes, tags, created_at, updated_at) VALUES\n`;
      
      const favoriteValues = favorites.map(fav => {
        const values = [
          `'${fav.id}'`,
          `'${fav.user_id}'`,
          `'${fav.tape_id}'`,
          fav.notes ? `'${escapeSQLString(fav.notes)}'` : "''",
          `'${JSON.stringify(fav.tags).replace(/'/g, "''")}'`,
          `'${fav.created_at}'`,
          `'${fav.updated_at}'`
        ];
        return `(${values.join(', ')})`;
      });
      
      sqlContent += favoriteValues.join(',\n');
      sqlContent += `;\n\n`;
    }

    // Add collections data
    if (collections && collections.length > 0) {
      sqlContent += `-- بيانات مجموعات المفضلة (${collections.length} مجموعة)\n`;
      sqlContent += `INSERT INTO favorite_collections (id, user_id, name, description, color, is_public, created_at, updated_at) VALUES\n`;
      
      const collectionValues = collections.map(col => {
        const values = [
          `'${col.id}'`,
          `'${col.user_id}'`,
          `'${escapeSQLString(col.name)}'`,
          col.description ? `'${escapeSQLString(col.description)}'` : "''",
          `'${col.color}'`,
          col.is_public ? 'true' : 'false',
          `'${col.created_at}'`,
          `'${col.updated_at}'`
        ];
        return `(${values.join(', ')})`;
      });
      
      sqlContent += collectionValues.join(',\n');
      sqlContent += `;\n\n`;
    }

    // Add collection items data
    if (collectionItems && collectionItems.length > 0) {
      sqlContent += `-- بيانات عناصر المجموعات (${collectionItems.length} عنصر)\n`;
      sqlContent += `INSERT INTO favorite_collection_items (id, collection_id, favorite_id, order_index, created_at) VALUES\n`;
      
      const itemValues = collectionItems.map(item => {
        const values = [
          `'${item.id}'`,
          `'${item.collection_id}'`,
          `'${item.favorite_id}'`,
          item.order_index.toString(),
          `'${item.created_at}'`
        ];
        return `(${values.join(', ')})`;
      });
      
      sqlContent += itemValues.join(',\n');
      sqlContent += `;\n\n`;
    }

    // Add footer
    sqlContent += `-- انتهاء النسخة الاحتياطية\n`;
    sqlContent += `-- إجمالي الأشرطة: ${tapes?.length || 0}\n`;
    sqlContent += `-- إجمالي المفضلة: ${favorites?.length || 0}\n`;
    sqlContent += `-- إجمالي المجموعات: ${collections?.length || 0}\n`;
    sqlContent += `-- إجمالي عناصر المجموعات: ${collectionItems?.length || 0}\n`;

    // Create and download file
    const blob = new Blob([sqlContent], { type: 'text/sql;charset=utf-8' });
    saveAs(blob, `backup_hudawalnoor_${new Date().toISOString().split('T')[0]}.sql`);

    return {
      success: true,
      message: 'تم تصدير النسخة الاحتياطية بصيغة SQL بنجاح',
      stats: {
        tapes: tapes?.length || 0,
        favorites: favorites?.length || 0,
        collections: collections?.length || 0,
        collectionItems: collectionItems?.length || 0
      }
    };
  } catch (error) {
    console.error('SQL export error:', error);
    throw new Error(`حدث خطأ في تصدير النسخة الاحتياطية: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
  }
};

// Helper function to escape SQL strings
const escapeSQLString = (str: string): string => {
  if (!str) return '';
  return str.replace(/'/g, "''").replace(/\\/g, '\\\\');
};

// Generate table creation SQL
const generateTableCreationSQL = (): string => {
  return `
-- إنشاء جدول الأشرطة
CREATE TABLE IF NOT EXISTS tapes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tape_number text UNIQUE NOT NULL,
  duration text NOT NULL,
  category text NOT NULL,
  sequence_relation text DEFAULT '',
  audio_quality text NOT NULL,
  question_types text[] DEFAULT '{}',
  transcription_text text DEFAULT '',
  subject_classification text[] DEFAULT '{}',
  download_link text DEFAULT '',
  source_location text DEFAULT '',
  source_link text DEFAULT '',
  raw_link text DEFAULT '',
  ready_link text DEFAULT '',
  material_classification text[] DEFAULT '{}',
  noise_type text DEFAULT '',
  duration_after_study text DEFAULT '',
  duration_after_editing text DEFAULT '',
  study_assignee text DEFAULT '',
  editing_assignee text DEFAULT '',
  broadcast_evaluation text DEFAULT '',
  has_content_markers boolean DEFAULT false,
  has_markers boolean DEFAULT false,
  main_topic text DEFAULT '',
  material_rating integer DEFAULT 0 CHECK (material_rating >= 0 AND material_rating <= 5),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إنشاء جدول المفضلة
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tape_id uuid NOT NULL,
  notes text DEFAULT '',
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, tape_id)
);

-- إنشاء جدول مجموعات المفضلة
CREATE TABLE IF NOT EXISTS favorite_collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  color text DEFAULT 'blue',
  is_public boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إنشاء جدول عناصر مجموعات المفضلة
CREATE TABLE IF NOT EXISTS favorite_collection_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL,
  favorite_id uuid NOT NULL,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(collection_id, favorite_id)
);

-- إنشاء الفهارس
CREATE INDEX IF NOT EXISTS idx_tapes_tape_number ON tapes (tape_number);
CREATE INDEX IF NOT EXISTS idx_tapes_category ON tapes (category);
CREATE INDEX IF NOT EXISTS idx_tapes_audio_quality ON tapes (audio_quality);
CREATE INDEX IF NOT EXISTS idx_tapes_created_at ON tapes (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites (user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_tape_id ON favorites (tape_id);
CREATE INDEX IF NOT EXISTS idx_favorite_collections_user_id ON favorite_collections (user_id);
CREATE INDEX IF NOT EXISTS idx_favorite_collection_items_collection ON favorite_collection_items (collection_id, order_index);
`;
};

// Export user data only (for GDPR compliance)
export const exportUserDataSQL = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Get user's favorites
    const { data: favorites, error: favoritesError } = await supabase
      .from('favorites')
      .select(`
        *,
        tape:tapes(*)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (favoritesError) throw favoritesError;

    // Get user's collections
    const { data: collections, error: collectionsError } = await supabase
      .from('favorite_collections')
      .select(`
        *,
        items:favorite_collection_items(
          *,
          favorite:favorites(
            *,
            tape:tapes(*)
          )
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (collectionsError) throw collectionsError;

    // Generate user data export
    const userData = {
      user_info: {
        id: user.id,
        email: user.email,
        created_at: user.created_at,
        last_sign_in_at: user.last_sign_in_at,
        user_metadata: user.user_metadata
      },
      favorites: favorites || [],
      collections: collections || [],
      export_date: new Date().toISOString(),
      total_favorites: favorites?.length || 0,
      total_collections: collections?.length || 0
    };

    // Create JSON export
    const jsonContent = JSON.stringify(userData, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8' });
    saveAs(blob, `my_data_hudawalnoor_${new Date().toISOString().split('T')[0]}.json`);

    return {
      success: true,
      message: 'تم تصدير بياناتك الشخصية بنجاح',
      stats: {
        favorites: favorites?.length || 0,
        collections: collections?.length || 0
      }
    };
  } catch (error) {
    console.error('User data export error:', error);
    throw new Error(`حدث خطأ في تصدير بياناتك: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
  }
};

// Create full system backup
export const createSystemBackup = async () => {
  try {
    const backupData = {
      metadata: {
        backup_date: new Date().toISOString(),
        version: '1.0.0',
        system: 'أرشيف الهدى والنور'
      },
      sql_backup: await exportDatabaseSQL(),
      user_data: await exportUserDataSQL()
    };

    return {
      success: true,
      message: 'تم إنشاء النسخة الاحتياطية الكاملة بنجاح',
      data: backupData
    };
  } catch (error) {
    console.error('System backup error:', error);
    throw new Error(`حدث خطأ في إنشاء النسخة الاحتياطية: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
  }
};

// Excel Export Functions
export const exportTapesExcel = (tapes: Tape[], filename: string = 'تقرير_الأشرطة') => {
  // Create workbook
  const wb = XLSX.utils.book_new();
  
  // Main data sheet
  const mainData = tapes.map(tape => ({
    'رقم الشريط': tape.tape_number,
    'التصنيف': tape.category,
    'الطول الزمني': tape.duration,
    'جودة الصوت': tape.audio_quality,
    'العلاقة التسلسلية': tape.sequence_relation || '',
    'أنواع الأسئلة': tape.question_types.join(', '),
    'التصنيف الموضوعي': tape.subject_classification.join(', '),
    'التقسيم الموضوعي للمادة': tape.material_classification.join(', '),
    'الموضوع الرئيسي': tape.main_topic || '',
    'نوع الشوشرة': tape.noise_type || '',
    'طول المادة بعد الدراسة': tape.duration_after_study || '',
    'طول المادة بعد التحرير': tape.duration_after_editing || '',
    'المكلف بالدراسة': tape.study_assignee || '',
    'المكلف بالتحرير': tape.editing_assignee || '',
    'تقييم إمكانية البث': tape.broadcast_evaluation || '',
    'تقييم المادة': tape.material_rating || '',
    'يوجد ماركات': tape.has_markers ? 'نعم' : 'لا',
    'يوجد ماركات محتوى': tape.has_content_markers ? 'نعم' : 'لا',
    'مصدر التحميل': tape.source_location || '',
    'رابط التحميل': tape.download_link || '',
    'رابط المصدر': tape.source_link || '',
    'رابط الخام': tape.raw_link || '',
    'رابط الجاهز': tape.ready_link || '',
    'تاريخ الإضافة': formatDate(tape.created_at),
    'تاريخ التحديث': formatDate(tape.updated_at),
    'نص التفريغ': tape.transcription_text || ''
  }));
  
  const mainSheet = XLSX.utils.json_to_sheet(mainData);
  XLSX.utils.book_append_sheet(wb, mainSheet, 'بيانات الأشرطة');
  
  // Statistics sheet
  const stats = calculateStatistics(tapes);
  
  const statisticsData = [
    ['الإحصائية', 'القيمة'],
    ['إجمالي الأشرطة', stats.totalTapes],
    ['إجمالي الوقت', stats.totalDuration],
    ['متوسط الطول', stats.averageDuration],
    ['', ''],
    ['توزيع التصنيفات', ''],
    ...Object.entries(stats.categoryStats).map(([category, count]) => [
      category, 
      `${count} (${((count / stats.totalTapes) * 100).toFixed(1)}%)`
    ]),
    ['', ''],
    ['توزيع جودة الصوت', ''],
    ...Object.entries(stats.qualityStats).map(([quality, count]) => [
      quality, 
      `${count} (${((count / stats.totalTapes) * 100).toFixed(1)}%)`
    ]),
    ['', ''],
    ['حالة المعالجة', ''],
    ['الأشرطة المدروسة', `${stats.processingStats.withStudy} (${((stats.processingStats.withStudy / stats.totalTapes) * 100).toFixed(1)}%)`],
    ['الأشرطة المحررة', `${stats.processingStats.withEditing} (${((stats.processingStats.withEditing / stats.totalTapes) * 100).toFixed(1)}%)`],
    ['الأشرطة بها ماركات', `${stats.processingStats.withMarkers} (${((stats.processingStats.withMarkers / stats.totalTapes) * 100).toFixed(1)}%)`],
    ['الأشرطة بها ماركات محتوى', `${stats.processingStats.withContentMarkers} (${((stats.processingStats.withContentMarkers / stats.totalTapes) * 100).toFixed(1)}%)`],
    ['الأشرطة المقيمة للبث', `${stats.processingStats.withBroadcastEval} (${((stats.processingStats.withBroadcastEval / stats.totalTapes) * 100).toFixed(1)}%)`]
  ];
  
  const statsSheet = XLSX.utils.aoa_to_sheet(statisticsData);
  XLSX.utils.book_append_sheet(wb, statsSheet, 'الإحصائيات');
  
  // Category breakdown sheet
  const categoryBreakdown = Object.entries(stats.categoryStats).map(([category, count]) => {
    const categoryTapes = tapes.filter(t => t.category === category);
    const avgRating = categoryTapes.reduce((sum, t) => sum + t.material_rating, 0) / categoryTapes.length;
    const studiedCount = categoryTapes.filter(t => t.duration_after_study).length;
    const editedCount = categoryTapes.filter(t => t.duration_after_editing).length;
    
    return {
      'التصنيف': category,
      'عدد الأشرطة': count,
      'النسبة المئوية': `${((count / stats.totalTapes) * 100).toFixed(1)}%`,
      'متوسط التقييم': avgRating.toFixed(1),
      'عدد المدروسة': studiedCount,
      'عدد المحررة': editedCount,
      'نسبة الإنجاز': `${((editedCount / count) * 100).toFixed(1)}%`
    };
  });
  
  const categorySheet = XLSX.utils.json_to_sheet(categoryBreakdown);
  XLSX.utils.book_append_sheet(wb, categorySheet, 'تحليل التصنيفات');
  
  // Quality analysis sheet
  const qualityAnalysis = Object.entries(stats.qualityStats).map(([quality, count]) => {
    const qualityTapes = tapes.filter(t => t.audio_quality === quality);
    const avgRating = qualityTapes.reduce((sum, t) => sum + t.material_rating, 0) / qualityTapes.length;
    const broadcastReady = qualityTapes.filter(t => 
      t.broadcast_evaluation === 'ممتاز' || t.broadcast_evaluation === 'جيد'
    ).length;
    
    return {
      'جودة الصوت': quality,
      'عدد الأشرطة': count,
      'النسبة المئوية': `${((count / stats.totalTapes) * 100).toFixed(1)}%`,
      'متوسط التقييم': avgRating.toFixed(1),
      'جاهزة للبث': broadcastReady,
      'نسبة الجاهزية للبث': `${((broadcastReady / count) * 100).toFixed(1)}%`
    };
  });
  
  const qualitySheet = XLSX.utils.json_to_sheet(qualityAnalysis);
  XLSX.utils.book_append_sheet(wb, qualitySheet, 'تحليل الجودة');
  
  // Save the Excel file
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(data, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// Helper function to get processing status
const getProcessingStatus = (tape: Tape): string => {
  const statuses = [];
  if (tape.duration_after_study) statuses.push('مدروسة');
  if (tape.duration_after_editing) statuses.push('محررة');
  if (tape.broadcast_evaluation) statuses.push('مقيمة للبث');
  if (tape.material_rating > 0) statuses.push('مقيمة');
  
  return statuses.length > 0 ? statuses.join(', ') : 'غير مكتملة';
};

// Export filtered data
export const exportFilteredData = (tapes: Tape[], filters: any, format: 'pdf' | 'excel') => {
  const filterDescription = Object.entries(filters)
    .filter(([, value]) => value && (Array.isArray(value) ? value.length > 0 : true))
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        return `${key}: ${value.join(', ')}`;
      }
      return `${key}: ${value}`;
    })
    .join(' | ');
  
  const title = `تقرير_مفلتر_${filterDescription ? filterDescription.substring(0, 30) : 'جميع_البيانات'}`;
  
  if (format === 'pdf') {
    exportTapesPDF(tapes, title);
  } else {
    exportTapesExcel(tapes, title);
  }
};

// Export dashboard analytics
export const exportDashboardAnalytics = (tapes: Tape[], format: 'pdf' | 'excel') => {
  if (format === 'pdf') {
    exportDetailedReportPDF(tapes);
  } else {
    exportTapesExcel(tapes, 'تحليلات_لوحة_التحكم');
  }
};