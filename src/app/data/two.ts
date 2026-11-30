/**
 * Copy for the "Two Directions" concept (home page, header, footer, RTL demo).
 * Every claim restates facts already in profile.ts / ui.ts (Angular, RTL/i18n, SaaS & enterprise
 * dashboards, Vult & Mawhoob). Nothing here adds skills, metrics or employers.
 */
import type { L } from '../core/lang';


export const ROLE_LINE: L = { en: 'Frontend Developer', ar: 'مطوّر واجهات' };

export const TWO = {
  heroKicker: { en: 'Angular · LTR ⇄ RTL', ar: 'Angular · RTL ⇄ LTR' },
  scroll: { en: 'Scroll', ar: 'مرّر' },
  manifestoEyebrow: { en: 'Both directions', ar: 'في الاتجاهين' },
  manifesto: {
    en: 'I build Angular interfaces that read both ways — left to right, right to left — and ship them to production.',
    ar: 'أبني واجهات Angular تُقرأ في الاتجاهين — من اليسار إلى اليمين ومن اليمين إلى اليسار — وأوصلها إلى بيئة الإنتاج.',
  },
  workEyebrow: { en: 'Selected work', ar: 'أعمال مختارة' },
  workTitle: { en: 'Nine projects, all shipped', ar: 'تسعة مشاريع، كلها منشورة' },
  noLink: { en: 'Link offline', ar: 'بدون رابط' },
  view: { en: 'View', ar: 'عرض' },
  demoEyebrow: { en: 'Case study · RTL', ar: 'دراسة حالة · RTL' },
  demoTitle: { en: 'One dashboard. Two directions.', ar: 'لوحة تحكم واحدة. اتجاهان.' },
  demoLead: {
    en: 'Vult and Mawhoob ship Arabic and English from the same Angular codebase. Flip the switch: the layout mirrors with logical CSS properties, not a second stylesheet.',
    ar: 'تعمل Vult وMawhoob بالعربية والإنجليزية من قاعدة أكواد Angular واحدة. اقلب المفتاح: التخطيط ينعكس بخصائص CSS المنطقية، وليس بملف تنسيق ثانٍ.',
  },
  demoPoints: [
    { code: 'dir="rtl"', text: { en: 'on the root, one layout for both languages', ar: 'على الجذر، وتخطيط واحد للغتين' } },
    { code: 'margin-inline-start', text: { en: 'logical properties, never margin-left', ar: 'خصائص منطقية بدلًا من margin-left' } },
    { text: { en: 'Direction-aware icons, charts and motion', ar: 'أيقونات ورسوم بيانية وحركة تراعي الاتجاه' } },
    { text: { en: 'Arabic type that stays joined', ar: 'خط عربي تبقى حروفه متصلة' } },
  ] as readonly { code?: string; text: L }[],
  demoToggleAria: { en: 'Switch the demo dashboard direction', ar: 'تبديل اتجاه لوحة التحكم التجريبية' },
  demoNote: { en: 'Illustrative demo · sample data', ar: 'عرض توضيحي · بيانات تجريبية' },
  demoCase: { en: 'Read the Vult case study', ar: 'اقرأ دراسة حالة Vult' },
  expEyebrow: { en: 'Experience', ar: 'الخبرات' },
  expTitle: { en: 'Sole frontend developer, twice over', ar: 'المطوّر الوحيد للواجهة الأمامية، في شركتين' },
  expMore: { en: 'Full experience', ar: 'كل الخبرات' },
  aboutEyebrow: { en: 'About', ar: 'نبذة' },
  aboutMore: { en: 'More about me', ar: 'المزيد عني' },
  contactKicker: { en: 'Hiring for Angular?', ar: 'تبحث عن مطوّر Angular؟' },
  contactBig: { en: 'Let’s talk', ar: 'لنتحدّث' },
  copyEmail: { en: 'Copy email', ar: 'نسخ البريد' },
  copied: { en: 'Copied', ar: 'تم النسخ' },
} as const;

/** Marquee rows. Row direction follows the reading direction of its language. */
export const MARQUEE: readonly { lang: 'en' | 'ar'; items: readonly string[]; outline?: boolean }[] = [
  { lang: 'en', items: ['Angular', 'Signals', 'TypeScript', 'RxJS', 'SSR', 'NgRx', 'Reactive Forms', 'RTL / i18n'] },
  { lang: 'ar', items: ['لوحات تحكم', 'منصات SaaS', 'أنظمة المؤسسات', 'واجهات عربية وإنجليزية', 'البناء من الصفر', 'إعادة البناء'] },
  { lang: 'en', items: ['From scratch', 'Rebuilds', 'Enterprise workflows', 'Dashboards', 'Remote · UTC+2'], outline: true },
];

/** RTL demo dashboard labels (Vult's real modules); numbers are illustrative sample data. */
export const DEMO = {
  brand: { en: 'Academy', ar: 'الأكاديمية' },
  nav: [
    { en: 'Dashboard', ar: 'لوحة التحكم' },
    { en: 'Players', ar: 'اللاعبون' },
    { en: 'Subscriptions', ar: 'الاشتراكات' },
    { en: 'Payments', ar: 'المدفوعات' },
    { en: 'Reports', ar: 'التقارير' },
  ],
  title: { en: 'Overview', ar: 'نظرة عامة' },
  search: { en: 'Search…', ar: 'بحث…' },
  kpis: [
    { label: { en: 'Active players', ar: 'لاعبون نشطون' }, value: '1,284', delta: '+8%' },
    { label: { en: 'Subscriptions', ar: 'الاشتراكات' }, value: '932', delta: '+3%' },
    { label: { en: 'Renewals due', ar: 'تجديدات مستحقة' }, value: '47', delta: '−2%' },
  ],
  chart: { en: 'Payments this week', ar: 'مدفوعات هذا الأسبوع' },
  days: { en: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ar: ['سبت', 'أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'] },
  bars: [42, 64, 51, 78, 69, 88, 57],
  rows: { en: 'Latest registrations', ar: 'أحدث التسجيلات' },
} as const;
