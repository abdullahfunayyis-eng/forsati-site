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
};

export const whatsappLink = (text: string) =>
  SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}` : '';
