// صفحات تحويل قصيرة (/go/...) تُحتسب كزيارة في إحصاءات Cloudflare Web Analytics
// ثم تحوّل الزائر فوراً إلى واتساب أو رابط الدفع. بلا كوكيز وبلا أدوات تتبع إضافية.
// لرؤية النقرات: Cloudflare ← Web Analytics ← فلترة المسار يحتوي /go/
import { whatsappLink, paymentLink } from './config';
import { plans } from './data/cvPlans';
import { products } from './data/products';

export type GoTarget = { slug: string; url: string; label: string };

export const goTargets = (): GoTarget[] => {
  const list: GoTarget[] = [];
  for (const p of plans) {
    const msg = p.key === 'review'
      ? 'مرحباً، أرغب في طلب مراجعة سيرتي الذاتية ومعرفة تفاصيل الخدمة.'
      : `مرحباً، أرغب في طلب باقة "${p.name}" لكتابة السيرة الذاتية.`;
    list.push({ slug: `cv-wa-${p.key}`, label: 'واتساب', url: whatsappLink(msg) });
    if (paymentLink(p.key)) list.push({ slug: `cv-ask-${p.key}`, label: 'واتساب', url: whatsappLink(`مرحباً، لدي سؤال عن باقة "${p.name}" لكتابة السيرة الذاتية.`) });
    list.push({ slug: `cv-pay-${p.key}`, label: 'صفحة الدفع', url: paymentLink(p.key) });
  }
  for (const t of products) {
    list.push({ slug: `${t.key}-wa`, label: 'واتساب', url: whatsappLink(`مرحباً، أرغب في شراء "${t.name}" (${t.price} ريال).`) });
    if (paymentLink(t.key)) list.push({ slug: `${t.key}-ask`, label: 'واتساب', url: whatsappLink(`مرحباً، لدي سؤال عن "${t.name}".`) });
    list.push({ slug: `${t.key}-pay`, label: 'صفحة الدفع', url: paymentLink(t.key) });
  }
  // الزر العائم في كل الصفحات، وأزرار واتساب داخل المقالات (حسب تصنيف المقال).
  list.push({ slug: 'float-wa', label: 'واتساب', url: whatsappLink('مرحباً، لدي استفسار عن خدمات فرصتي.') });
  list.push({ slug: 'article-wa', label: 'واتساب', url: whatsappLink('مرحباً، قرأت مقالاً في فرصتي وأرغب في طلب خدمة كتابة السيرة الذاتية.') });
  list.push({ slug: 'article-wa-cv', label: 'واتساب', url: whatsappLink('مرحباً، قرأت مقالاً في فرصتي عن السيرة الذاتية وأرغب في الاستفسار عن القالب أو خدمة الكتابة.') });
  list.push({ slug: 'article-wa-interview', label: 'واتساب', url: whatsappLink('مرحباً، قرأت مقالاً في فرصتي عن المقابلات وأرغب في الاستفسار عن دليل المقابلة أو بنك الأسئلة.') });
  list.push({ slug: 'article-wa-rights', label: 'واتساب', url: whatsappLink('مرحباً، قرأت مقالاً في فرصتي عن حقوق الموظف وأرغب في الاستفسار عن كتاب «حقوقك في نظام العمل».') });
  list.push({ slug: 'article-wa-salary', label: 'واتساب', url: whatsappLink('مرحباً، قرأت مقالاً في فرصتي عن التفاوض على الراتب وأرغب في الاستفسار عن دليل التفاوض.') });
  list.push({ slug: 'article-wa-letters', label: 'واتساب', url: whatsappLink('مرحباً، قرأت مقالاً في فرصتي وأرغب في الاستفسار عن حزمة الخطابات الجاهزة.') });
  list.push({ slug: 'store-ask', label: 'واتساب', url: whatsappLink('مرحباً، وصلت من متجر فرصتي وأرغب في معرفة الملف المناسب لوضعي.') });
  list.push({ slug: 'contact-wa', label: 'واتساب', url: whatsappLink('مرحباً، لدي استفسار بخصوص موقع فرصتي.') });
  return list.filter((t) => t.url);
};

export const goHref = (slug: string) => `/go/${slug}`;
