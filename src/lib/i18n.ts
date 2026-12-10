export type Lang = 'en' | 'ar';

const en = {
  appName: 'Medix',
  loading: 'Loading…',
  home: 'Home',
  library: 'Library',
  inbox: 'Inbox',
  search: 'Search',
  settings: 'Settings',
  newNote: 'New note',
  close: 'Close',
  signIn: 'Sign in',
  signingIn: 'Signing in…',
  email: 'Email',
  password: 'Password',
  loginFailed: 'Could not sign in. Check your email and password.',
  signOut: 'Sign out',
  account: 'Account',
  language: 'Language',
  english: 'English',
  arabic: 'العربية',
  theme: 'Appearance',
  themeSystem: 'Automatic',
  themeLight: 'Light',
  themeDark: 'Dark',
  connection: 'Connection',
  checkConnection: 'Check connection',
  checking: 'Checking…',
  connected: 'Connected to your database',
  topicsCount: 'Topics in your library: {n}',
  connectionFailed: 'Connection failed',
  searchPlaceholder: 'Search topics, drugs, notes',
  dueForReview: 'Due for review',
  recent: 'Recent',
  favorites: 'Favorites',
  nothingYet: 'Nothing yet',
  laterStep: 'This part is built in a later step.',
  captureNotice: 'The writing screen is built in step 4. This page only shows the layout.',
} as const;

export type Key = keyof typeof en;

const ar: Record<Key, string> = {
  appName: 'Medix',
  loading: 'جارٍ التحميل…',
  home: 'الرئيسية',
  library: 'المكتبة',
  inbox: 'الوارد',
  search: 'بحث',
  settings: 'الإعدادات',
  newNote: 'ملاحظة جديدة',
  close: 'إغلاق',
  signIn: 'تسجيل الدخول',
  signingIn: 'جارٍ تسجيل الدخول…',
  email: 'البريد الإلكتروني',
  password: 'كلمة المرور',
  loginFailed: 'تعذّر تسجيل الدخول. تحقق من البريد وكلمة المرور.',
  signOut: 'تسجيل الخروج',
  account: 'الحساب',
  language: 'اللغة',
  english: 'English',
  arabic: 'العربية',
  theme: 'المظهر',
  themeSystem: 'تلقائي',
  themeLight: 'فاتح',
  themeDark: 'داكن',
  connection: 'الاتصال',
  checkConnection: 'فحص الاتصال',
  checking: 'جارٍ الفحص…',
  connected: 'متصل بقاعدة البيانات',
  topicsCount: 'عدد المواضيع في مكتبتك: {n}',
  connectionFailed: 'فشل الاتصال',
  searchPlaceholder: 'ابحث في المواضيع والأدوية والملاحظات',
  dueForReview: 'مستحق للمراجعة',
  recent: 'الأحدث',
  favorites: 'المفضلة',
  nothingYet: 'لا شيء بعد',
  laterStep: 'هذا القسم يُبنى في خطوة لاحقة.',
  captureNotice: 'شاشة الكتابة تُبنى في الخطوة 4. هذه الصفحة تعرض التخطيط فقط.',
};

export const dictionaries: Record<Lang, Record<Key, string>> = { en, ar };

export function dirOf(lang: Lang): 'ltr' | 'rtl' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

export function detectLang(saved: string | null, navigatorLang: string | undefined): Lang {
  if (saved === 'ar' || saved === 'en') return saved;
  return navigatorLang?.toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

export function format(text: string, vars?: Record<string, string | number>): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
