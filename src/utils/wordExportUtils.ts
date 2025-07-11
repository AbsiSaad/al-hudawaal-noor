import { saveAs } from 'file-saver';
import { Tape } from '../types/Tape';

// Helper function to create Word document content
const createWordDocument = (content: string, filename: string) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${filename}</title>
      <style>
        body {
          font-family: 'Arial', 'Tahoma', sans-serif;
          direction: rtl;
          text-align: right;
          margin: 20px;
          line-height: 1.6;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #333;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .title {
          font-size: 24px;
          font-weight: bold;
          color: #2c3e50;
          margin-bottom: 10px;
        }
        .subtitle {
          font-size: 16px;
          color: #7f8c8d;
        }
        .section {
          margin-bottom: 30px;
          page-break-inside: avoid;
        }
        .section-title {
          font-size: 18px;
          font-weight: bold;
          color: #34495e;
          border-bottom: 1px solid #bdc3c7;
          padding-bottom: 5px;
          margin-bottom: 15px;
        }
        .field-group {
          margin-bottom: 20px;
        }
        .field-label {
          font-weight: bold;
          color: #2c3e50;
          margin-bottom: 5px;
        }
        .field-value {
          border: 1px solid #bdc3c7;
          padding: 8px;
          min-height: 25px;
          background-color: #f8f9fa;
        }
        .field-input {
          border: 1px solid #bdc3c7;
          padding: 8px;
          min-height: 25px;
          background-color: white;
        }
        .checkbox-field {
          display: inline-block;
          margin-left: 20px;
        }
        .table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        .table th, .table td {
          border: 1px solid #bdc3c7;
          padding: 8px;
          text-align: right;
        }
        .table th {
          background-color: #ecf0f1;
          font-weight: bold;
        }
        .page-break {
          page-break-before: always;
        }
        @media print {
          body { margin: 0; }
          .page-break { page-break-before: always; }
        }
      </style>
    </head>
    <body>
      ${content}
    </body>
    </html>
  `;

  const blob = new Blob([htmlContent], { type: 'application/msword;charset=utf-8' });
  saveAs(blob, `${filename}.doc`);
};

// Export Word template for manual data entry
export const exportWordTemplate = () => {
  const templateContent = `
    <div class="header">
      <div class="title">قالب بيانات شريط - أرشيف الهدى والنور</div>
      <div class="subtitle">للشيخ محمد ناصر الدين الألباني</div>
      <div style="margin-top: 10px; font-size: 12px; color: #7f8c8d;">
        تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}
      </div>
    </div>

    <div class="section">
      <div class="section-title">البيانات العامة</div>
      
      <div class="field-group">
        <div class="field-label">رقم الشريط *</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">رقم الشريط الخام</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">مدة الشريط * (HH:MM:SS)</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">الطول الكلي (HH:MM:SS)</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">فئة الشريط *</div>
        <div class="field-input">
          <div class="checkbox-field">☐ فتاوى</div>
          <div class="checkbox-field">☐ محاضرات</div>
          <div class="checkbox-field">☐ دروس</div>
          <div class="checkbox-field">☐ مجالس</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">جودة الصوت *</div>
        <div class="field-input">
          <div class="checkbox-field">☐ ممتازة</div>
          <div class="checkbox-field">☐ جيدة</div>
          <div class="checkbox-field">☐ متوسطة</div>
          <div class="checkbox-field">☐ ضعيفة</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">رابط مصدر الأشرطة في شبكة الانترنت</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">تم تعبئة البيانات العامة من قبل</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">أصل السلسلة</div>
        <div class="field-input">
          <div class="checkbox-field">☐ الإصدار الأول</div>
          <div class="checkbox-field">☐ الإصدار الجديد</div>
          <div class="checkbox-field">☐ فتاوى جدة</div>
          <div class="checkbox-field">☐ الفتاوى الإمارتية</div>
          <div class="checkbox-field">☐ فتاوى عبر الهاتف</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">جودة الشريط عموما (1-5)</div>
        <div class="field-input">
          <div class="checkbox-field">☐ 1</div>
          <div class="checkbox-field">☐ 2</div>
          <div class="checkbox-field">☐ 3</div>
          <div class="checkbox-field">☐ 4</div>
          <div class="checkbox-field">☐ 5</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">يوجد ترقيم صوتي</div>
        <div class="field-input">
          <div class="checkbox-field">☐ نعم</div>
          <div class="checkbox-field">☐ لا</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">مصدر المادة الصوتية</div>
        <div class="field-input">
          <div class="checkbox-field">☐ موقع دعوتنا أولا</div>
          <div class="checkbox-field">☐ اشرطة كاسيت من ليبيا</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">تاريخ تسجيل المجلس في حياة الشيخ</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">مكان تسجيل المجلس</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">تاريخ نشر الشريط عبر الانترنت للناس</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">فهرس الشريط او التقسيمات العامة</div>
        <div class="field-input" style="min-height: 80px;"></div>
      </div>

      <div class="field-group">
        <div class="field-label">التفريغ النصي لكامل الشريط</div>
        <div class="field-input" style="min-height: 120px;"></div>
      </div>

      <div class="field-group">
        <div class="field-label">العنوان (كما هو مدخل في اصل الشريط في البيانات الوصفية)</div>
        <div class="field-input"></div>
      </div>
    </div>

    <div class="page-break"></div>

    <div class="section">
      <div class="section-title">دراسة المادة الصوتية</div>
      
      <div class="field-group">
        <div class="field-label">رابط المادة المدروسة التابع للإذاعة</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">الطول الكلي بعد الدراسة</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">اسم المكلف بدراسة المادة الصوتية</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">امتداد الملف</div>
        <div class="field-input">
          <div class="checkbox-field">☐ mp3</div>
          <div class="checkbox-field">☐ mp4</div>
          <div class="checkbox-field">☐ wav</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">عدد العينات (Sample Rate)</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">معدل البث (Bit Rate)</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">مستوى الدي بي</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">صوت الشيخ عموما</div>
        <div class="field-input">
          <div class="checkbox-field">☐ واضح</div>
          <div class="checkbox-field">☐ ضعيف</div>
          <div class="checkbox-field">☐ يحتاج الى معالجة</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">صوت السائل او المشارك</div>
        <div class="field-input">
          <div class="checkbox-field">☐ واضح</div>
          <div class="checkbox-field">☐ ضعيف</div>
          <div class="checkbox-field">☐ يحتاج الى معالجة</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">نوع التصنيف الذي يغلب على اكثر الشريط</div>
        <div class="field-input">
          <div class="checkbox-field">☐ فتاوى</div>
          <div class="checkbox-field">☐ جلسة مفتوحة</div>
          <div class="checkbox-field">☐ مجلس خاص</div>
          <div class="checkbox-field">☐ مناسبة</div>
          <div class="checkbox-field">☐ متنوع</div>
          <div class="checkbox-field">☐ مجلس مفتوح</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">نوع الفن الذي يغلب على الشريط</div>
        <div class="field-input">
          <div class="checkbox-field">☐ الفقه</div>
          <div class="checkbox-field">☐ الحديث</div>
          <div class="checkbox-field">☐ مصطلح الحديث</div>
          <div class="checkbox-field">☐ علوم القران</div>
          <div class="checkbox-field">☐ التفسير</div>
          <div class="checkbox-field">☐ العقيدة والمنهج</div>
          <div class="checkbox-field">☐ متنوع</div>
          <div class="checkbox-field">☐ السياسة الشرعية</div>
          <div class="checkbox-field">☐ فقه النوازل</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">هل المتكلم الشيخ فقط ام يوجد اخرون؟</div>
        <div class="field-input">
          <div class="checkbox-field">☐ نعم - الشيخ فقط</div>
          <div class="checkbox-field">☐ لا - يوجد آخرون</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">كم عدد المتكلمين مع الشيخ الذين تظهر أصواتهم في التسجيل؟</div>
        <div class="field-input">
          <div class="checkbox-field">☐ 1</div>
          <div class="checkbox-field">☐ 2</div>
          <div class="checkbox-field">☐ 3</div>
          <div class="checkbox-field">☐ 4</div>
          <div class="checkbox-field">☐ كثيرون</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">من هو المشارك مع الشيخ في الكلام؟</div>
        <div class="field-input">
          <div class="checkbox-field">☐ شخص مجهول</div>
          <div class="checkbox-field">☐ أبو ليلة محمد أحمد</div>
          <div class="checkbox-field">☐ على الحلبي</div>
          <div class="checkbox-field">☐ حسن مشهور</div>
          <div class="checkbox-field">☐ محمد شقرة</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">ملاحظات بعد الدراسة الصوتية</div>
        <div class="field-input" style="min-height: 80px;"></div>
      </div>

      <div class="field-group">
        <div class="field-label">توصيات بعد الدراسة الصوتية</div>
        <div class="field-input" style="min-height: 80px;"></div>
      </div>
    </div>

    <div class="page-break"></div>

    <div class="section">
      <div class="section-title">التحرير الصوتي</div>
      
      <div class="field-group">
        <div class="field-label">رابط المادة المحررة صوتيا</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">الطول الكلي بعد التحرير الصوتي</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">اسم المكلف بتحرير المادة صوتيا</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">نوع الشوشرة</div>
        <div class="field-input">
          <div class="checkbox-field">☐ عادي جدا</div>
          <div class="checkbox-field">☐ جهاز التخزين</div>
          <div class="checkbox-field">☐ بيئة التسجيل</div>
          <div class="checkbox-field">☐ حديث الجمهور</div>
          <div class="checkbox-field">☐ لاقط التسجيل</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">تم إزالة الشوشرة</div>
        <div class="field-input">
          <div class="checkbox-field">☐ نعم وبدون التأثير على صوت الشيخ</div>
          <div class="checkbox-field">☐ نعم ولكن تأثر صوت الشيخ قليلا</div>
          <div class="checkbox-field">☐ لا</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">تم إضافة ماركات</div>
        <div class="field-input">
          <div class="checkbox-field">☐ نعم</div>
          <div class="checkbox-field">☐ لا</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">تم وضع علامات (ماركات) تحتاج الى مراجعة وإزالة</div>
        <div class="field-input">
          <div class="checkbox-field">☐ نعم</div>
          <div class="checkbox-field">☐ لا</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">المدة تحتاج الى استبدال السائل</div>
        <div class="field-input">
          <div class="checkbox-field">☐ نعم</div>
          <div class="checkbox-field">☐ لا</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">السائل يمكن استبداله</div>
        <div class="field-input">
          <div class="checkbox-field">☐ بسهولة</div>
          <div class="checkbox-field">☐ صعب</div>
          <div class="checkbox-field">☐ لا يمكن</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">مجلس الشيخ</div>
        <div class="field-input">
          <div class="checkbox-field">☐ كامل</div>
          <div class="checkbox-field">☐ ناقص</div>
          <div class="checkbox-field">☐ يمكن بثه وهو ناقص</div>
          <div class="checkbox-field">☐ متسلسل مع اشرطة أخرى</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">عدد الأشرطة التي تتبع بعضها من ناحية الموضوع إذا وجدت</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">صوت الشيخ بعد التحرير</div>
        <div class="field-input">
          <div class="checkbox-field">☐ واضح</div>
          <div class="checkbox-field">☐ ضعيف</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">اقتراح العنوان المناسب للمجلس</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">عدد المقاطع الصوتية المستخرجة - برامج قصيرة - والجاهزة للبث</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">تم انشاء رقم ارشيفي كمادة جاري العمل عليها للتحرير تحت رقم</div>
        <div class="field-input"></div>
      </div>
    </div>

    <div class="page-break"></div>

    <div class="section">
      <div class="section-title">البث المسموع</div>
      
      <div class="field-group">
        <div class="field-label">رابط المادة الجاهزة للبث</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">الطول الكلي بعد اعدادها للبث - بالمقدمات</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">اسم المكلف باعتمادها كجاهز للبث</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">تم اعتمادها</div>
        <div class="field-input">
          <div class="checkbox-field">☐ نعم</div>
          <div class="checkbox-field">☐ لا</div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">في حال كونها موسمية فإن الموسم الذي تلحق به هو</div>
        <div class="field-input"></div>
      </div>

      <div class="field-group">
        <div class="field-label">تم ايقافها لأسباب وهي</div>
        <div class="field-input" style="min-height: 80px;"></div>
      </div>
    </div>

    <div style="margin-top: 50px; text-align: center; font-size: 12px; color: #7f8c8d;">
      <p>تم إنشاء هذا القالب بواسطة نظام أرشيف الهدى والنور</p>
      <p>للشيخ محمد ناصر الدين الألباني - رحمه الله</p>
    </div>
  `;

  createWordDocument(templateContent, 'قالب_بيانات_شريط');
};

// Export comprehensive Word report
export const exportComprehensiveWordReport = (tapes: Tape[]) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateStatistics = (tapes: Tape[]) => {
    const totalTapes = tapes.length;
    const totalDuration = tapes.reduce((total, tape) => {
      try {
        const parts = tape.duration.split(':').map(Number);
        if (parts.length === 2) {
          const [hours, minutes] = parts;
          return total + (hours * 3600) + (minutes * 60);
        } else if (parts.length === 3) {
          const [hours, minutes, seconds] = parts;
          return total + (hours * 3600) + (minutes * 60) + (seconds || 0);
        }
        return total;
      } catch (error) {
        return total;
      }
    }, 0);

    const categoryStats = tapes.reduce((acc, tape) => {
      acc[tape.category] = (acc[tape.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const qualityStats = tapes.reduce((acc, tape) => {
      acc[tape.audio_quality] = (acc[tape.audio_quality] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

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
      categoryStats,
      qualityStats,
      processingStats
    };
  };

  const formatDuration = (seconds: number): string => {
    if (isNaN(seconds) || seconds < 0) return '00:00:00';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const stats = calculateStatistics(tapes);

  const reportContent = `
    <div class="header">
      <div class="title">التقرير الشامل لأرشيف الهدى والنور</div>
      <div class="subtitle">للشيخ محمد ناصر الدين الألباني - رحمه الله</div>
      <div style="margin-top: 15px; font-size: 14px; color: #7f8c8d;">
        تاريخ التقرير: ${formatDate(new Date().toISOString())}<br>
        عدد الأشرطة: ${stats.totalTapes}<br>
        إجمالي الوقت: ${stats.totalDuration}
      </div>
    </div>

    <div class="section">
      <div class="section-title">الملخص التنفيذي</div>
      <p>يحتوي أرشيف الهدى والنور على <strong>${stats.totalTapes}</strong> شريط صوتي بإجمالي وقت <strong>${stats.totalDuration}</strong>. هذا الأرشيف يمثل تراثاً علمياً ثميناً للشيخ محمد ناصر الدين الألباني رحمه الله، ويشمل مختلف أنواع المواد العلمية من فتاوى ومحاضرات ودروس ومجالس علمية.</p>
      
      <h4>حالة المعالجة:</h4>
      <ul>
        <li>الأشرطة المدروسة: <strong>${stats.processingStats.withStudy}</strong> (${((stats.processingStats.withStudy / stats.totalTapes) * 100).toFixed(1)}%)</li>
        <li>الأشرطة المحررة: <strong>${stats.processingStats.withEditing}</strong> (${((stats.processingStats.withEditing / stats.totalTapes) * 100).toFixed(1)}%)</li>
        <li>الأشرطة المقيمة للبث: <strong>${stats.processingStats.withBroadcastEval}</strong> (${((stats.processingStats.withBroadcastEval / stats.totalTapes) * 100).toFixed(1)}%)</li>
        <li>الأشرطة بها ماركات: <strong>${stats.processingStats.withMarkers}</strong> (${((stats.processingStats.withMarkers / stats.totalTapes) * 100).toFixed(1)}%)</li>
        <li>الأشرطة بها ماركات محتوى: <strong>${stats.processingStats.withContentMarkers}</strong> (${((stats.processingStats.withContentMarkers / stats.totalTapes) * 100).toFixed(1)}%)</li>
      </ul>
    </div>

    <div class="section">
      <div class="section-title">تحليل التصنيفات</div>
      <table class="table">
        <thead>
          <tr>
            <th>التصنيف</th>
            <th>عدد الأشرطة</th>
            <th>النسبة المئوية</th>
          </tr>
        </thead>
        <tbody>
          ${Object.entries(stats.categoryStats)
            .sort(([,a], [,b]) => b - a)
            .map(([category, count]) => `
              <tr>
                <td>${category}</td>
                <td>${count}</td>
                <td>${((count / stats.totalTapes) * 100).toFixed(1)}%</td>
              </tr>
            `).join('')}
        </tbody>
      </table>
    </div>

    <div class="section">
      <div class="section-title">تحليل جودة الصوت</div>
      <table class="table">
        <thead>
          <tr>
            <th>جودة الصوت</th>
            <th>عدد الأشرطة</th>
            <th>النسبة المئوية</th>
          </tr>
        </thead>
        <tbody>
          ${Object.entries(stats.qualityStats)
            .sort(([,a], [,b]) => b - a)
            .map(([quality, count]) => `
              <tr>
                <td>${quality}</td>
                <td>${count}</td>
                <td>${((count / stats.totalTapes) * 100).toFixed(1)}%</td>
              </tr>
            `).join('')}
        </tbody>
      </table>
    </div>

    <div class="page-break"></div>

    <div class="section">
      <div class="section-title">قائمة تفصيلية بجميع الأشرطة</div>
      <table class="table">
        <thead>
          <tr>
            <th>رقم الشريط</th>
            <th>التصنيف</th>
            <th>الطول</th>
            <th>جودة الصوت</th>
            <th>حالة المعالجة</th>
            <th>تاريخ الإضافة</th>
          </tr>
        </thead>
        <tbody>
          ${tapes.map(tape => `
            <tr>
              <td>${tape.tape_number}</td>
              <td>${tape.category}</td>
              <td>${tape.duration}</td>
              <td>${tape.audio_quality}</td>
              <td>
                ${tape.duration_after_study ? '✓ مدروسة' : ''}
                ${tape.duration_after_editing ? ' ✓ محررة' : ''}
                ${tape.broadcast_evaluation ? ' ✓ مقيمة للبث' : ''}
              </td>
              <td>${formatDate(tape.created_at)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="section">
      <div class="section-title">التوصيات</div>
      <h4>التوصيات العامة لتطوير الأرشيف:</h4>
      <ol>
        <li><strong>استكمال المعالجة:</strong> العمل على استكمال دراسة وتحرير الأشرطة المتبقية لزيادة نسبة الأشرطة الجاهزة للبث.</li>
        <li><strong>تحسين الجودة:</strong> مراجعة الأشرطة ذات الجودة المتوسطة والضعيفة لتحسين جودتها الصوتية.</li>
        <li><strong>التصنيف والفهرسة:</strong> استكمال تصنيف الأشرطة وإضافة الكلمات المفتاحية لتسهيل البحث.</li>
        <li><strong>الرقمنة والحفظ:</strong> ضمان حفظ جميع الأشرطة بصيغ رقمية عالية الجودة.</li>
        <li><strong>إتاحة المحتوى:</strong> العمل على إتاحة المحتوى للجمهور بطرق مختلفة ومناسبة.</li>
      </ol>

      <h4>الأولويات في المعالجة:</h4>
      <ol>
        <li>الأشرطة ذات الجودة الممتازة والجيدة</li>
        <li>الفتاوى والمحاضرات الأكثر طلباً</li>
        <li>الأشرطة الكاملة غير المقطعة</li>
        <li>المواد النادرة والفريدة</li>
      </ol>
    </div>

    <div class="section">
      <div class="section-title">خاتمة</div>
      <p>يمثل أرشيف الهدى والنور كنزاً علمياً ثميناً يحتوي على تراث الشيخ محمد ناصر الدين الألباني رحمه الله. هذا التقرير يوضح الحالة الراهنة للأرشيف ويقدم رؤية شاملة لمحتوياته. نسأل الله أن ينفع بهذا العلم وأن يجعله في ميزان حسنات الشيخ رحمه الله.</p>
      
      <p style="text-align: center; margin-top: 30px; font-style: italic;">
        "وَمَنْ أَحْيَاهَا فَكَأَنَّمَا أَحْيَا النَّاسَ جَمِيعًا"
      </p>
    </div>

    <div style="margin-top: 50px; text-align: center; font-size: 12px; color: #7f8c8d; border-top: 1px solid #bdc3c7; padding-top: 20px;">
      <p>تم إنشاء هذا التقرير بواسطة نظام أرشيف الهدى والنور</p>
      <p>تاريخ الإنشاء: ${new Date().toLocaleString('ar-SA')}</p>
      <p>عدد الصفحات: متغير حسب المحتوى</p>
    </div>
  `;

  createWordDocument(reportContent, `تقرير_شامل_${new Date().toISOString().split('T')[0]}`);
};