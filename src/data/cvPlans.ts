// باقات خدمة السيرة الذاتية: مصدر واحد لصفحة /cv وصفحات التحويل /go.
export type Plan = { key: string; name: string; price: number; days: string; featured?: boolean; items: string[] };

export const plans: Plan[] = [
  { key: 'review', name: 'مراجعة', price: 49, days: 'خلال 48 ساعة', items: ['تقرير ملاحظات مكتوب على سيرتك الحالية', 'اقتراحات للصياغة والترتيب', 'نقاط تحسين التوافق مع أنظمة الفرز الآلي'] },
  { key: 'basic', name: 'أساسية', price: 149, days: 'خلال 3 أيام', items: ['سيرة ذاتية جديدة بلغة واحدة (عربي أو إنجليزي)', 'متوافقة مع أنظمة الفرز الآلي (ATS)', 'تعديل واحد مجاني'] },
  { key: 'pro', name: 'احترافية', price: 249, days: 'خلال 3 أيام', featured: true, items: ['سيرة ذاتية بالعربية والإنجليزية', 'خطاب تقديم (Cover Letter)', 'تعديلان مجانيان'] },
  { key: 'full', name: 'شاملة', price: 349, days: 'خلال 5 أيام', items: ['كل ما في الباقة الاحترافية', 'تحسين ملفك في LinkedIn', 'تعديلات مجانية لمدة 14 يوماً'] },
];
