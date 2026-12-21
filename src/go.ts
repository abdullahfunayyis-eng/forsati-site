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
    list.push({ slug: `cv-wa-${p.key}`, label: 'واتساب', url: whatsappLink(`مرحباً، أرغب في طلب باقة "${p.name}" لكتابة السيرة الذاتية.`) });
    if (paymentLink(p.key)) list.push({ slug: `cv-ask-${p.key}`, label: 'واتساب', url: whatsappLink(`مرحباً، لدي سؤال عن باقة "${p.name}" لكتابة السيرة الذاتية.`) });
    list.push({ slug: `cv-pay-${p.key}`, label: 'صفحة الدفع', url: paymentLink(p.key) });
  }
  for (const t of products) {
    list.push({ slug: `${t.key}-wa`, label: 'واتساب', url: whatsappLink(`مرحباً، أرغب في شراء "${t.name}" (${t.price} ريال).`) });
    if (paymentLink(t.key)) list.push({ slug: `${t.key}-ask`, label: 'واتساب', url: whatsappLink(`مرحباً، لدي سؤال عن "${t.name}".`) });
    list.push({ slug: `${t.key}-pay`, label: 'صفحة الدفع', url: paymentLink(t.key) });
  }
  list.push({ slug: 'contact-wa', label: 'واتساب', url: whatsappLink('مرحباً، لدي استفسار بخصوص موقع فرصتي.') });
  return list.filter((t) => t.url);
};

export const goHref = (slug: string) => `/go/${slug}`;
