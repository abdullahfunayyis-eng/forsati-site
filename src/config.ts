export const SITE = {
  name: 'فرصتي',
  brand: 'FORSSATI',
  url: 'https://forsatijobs.com',
  description:
    'دليل التوظيف في السعودية: أدلة السيرة الذاتية والمقابلات، حاسبات مجانية لنهاية الخدمة، وخدمة كتابة سيرة ذاتية احترافية.',
  // رقم واتساب بالصيغة الدولية بدون + أو مسافات، مثال: 9665XXXXXXXX
  // اتركه فارغاً حتى يتوفر الرقم؛ ستعرض صفحة الخدمة تنبيهاً بدلاً من زر الطلب.
  whatsapp: '966554856252',
};

export const whatsappLink = (text: string) =>
  SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}` : '';
