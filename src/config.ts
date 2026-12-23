export const SITE = {
  name: 'فرصتي',
  brand: 'FORSSATI',
  url: 'https://forsatijobs.com',
  description:
    'دليل التوظيف في السعودية: أدلة السيرة الذاتية والمقابلات، حاسبات مجانية لنهاية الخدمة، وخدمة كتابة سيرة ذاتية احترافية.',
  // رقم واتساب بالصيغة الدولية بدون + أو مسافات، مثال: 9665XXXXXXXX
  // اتركه فارغاً حتى يتوفر الرقم؛ ستعرض صفحة الخدمة تنبيهاً بدلاً من زر الطلب.
  whatsapp: '966554856252',
  // بيانات الإفصاح النظامي (نظام التجارة الإلكترونية). تُعرض في التذييل فقط عند تعبئتها.
  // لا تضع قيماً تجريبية هنا.
  legal: {
    entityName: '', // الاسم المسجل في السجل التجاري أو وثيقة العمل الحر
    registrationType: '', // مثال: 'سجل تجاري' أو 'وثيقة العمل الحر'
    registrationNumber: '',
    vatNumber: '', // يُملأ فقط إذا كانت المنشأة مسجلة في ضريبة القيمة المضافة
  },
  // روابط الدفع من بوابة دفع مرخّصة (مثل Moyasar أو Tap Payment Links)، رابط لكل باقة.
  // اتركها فارغة حتى تُنشأ الروابط الحقيقية؛ عندها تعرض صفحة الخدمة زر واتساب فقط.
  // لا تضع روابط تجريبية (sandbox) هنا: هذه القيم تُنشر على الموقع الحي.
  payments: {
    review: '',
    basic: '',
    pro: '',
    full: '',
    'tpl-cv': '',
    'tpl-guide': '',
    'tpl-bundle': '',
    'tpl-rights': '',
    'tpl-salary': '',
    'tpl-bank': '',
    'tpl-letters': '',
  } as Record<string, string>,
};

// يقبل رابط الدفع فقط إذا كان https، حتى لا يُنشر رابط غير آمن بالخطأ.
export const paymentLink = (key: string) => {
  const url = SITE.payments[key] || '';
  return url.startsWith('https://') ? url : '';
};

export const whatsappLink = (text: string) =>
  SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}` : '';
