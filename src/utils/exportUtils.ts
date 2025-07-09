import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Tape } from '../types/Tape';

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