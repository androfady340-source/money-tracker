# 💰 MoneyFlow - تطبيق تتبع المصاريف الذكي

تطبيق حديث وجذاب لتتبع المصاريف الشخصية مع أنيميشن 3D مذهلة، رسوم بيانية تفاعلية، وأهداف ادخار ذكية. مبني بتقنيات حديثة وجاهز للنشر على Vercel.

## ✨ المميزات

### 🎨 تصميم مذهل
- **Dark Mode افتراضي** مع ألوان ذهبية/خضراء أنيقة
- **Glassmorphism** وتأثيرات ضبابية جميلة
- **أنيميشن 3D للفلوس** باستخدام Three.js + CSS
- **Micro-interactions** سلسة في كل تفاعل

### 📊 تتبع ذكي
- إضافة دخل/مصروفات بفئات محددة
- رسوم بيانية تفاعلية (Recharts)
- فلترة حسب التاريخ والفئة
- إحصائيات سريعة

### 🎯 أهداف ادخار
- إنشاء أهداف بأيقونات وألوان مخصصة
- تتبع التقدم بحلقات دائرية متحركة
- إضافة مبالغ للهدف بسهولة
- احتفال عند تحقيق الهدف

### 🔐 دخول تلقائي بدون صفحة تسجيل
- إنشاء جلسة Supabase مجهولة تلقائياً لكل متصفح
- لا توجد صفحة تسجيل دخول أو إنشاء حساب
- Row Level Security (RLS) يحافظ على فصل بيانات كل مساحة

### 📱 متجاوب بالكامل
- Mobile-first design
- PWA ready
- يعمل على جميع الأجهزة

## 🛠 التقنيات المستخدمة

| التقنية | الاستخدام |
|----------|-----------|
| **React 18 + TypeScript** | الواجهة الأمامية |
| **Vite** | أداة البناء السريعة |
| **Tailwind CSS v4** | التصميم |
| **Three.js** | أنيميشن 3D |
| **Framer Motion** | الأنيميشن |
| **Recharts** | الرسوم البيانية |
| **Zustand** | إدارة الحالة |
| **Supabase** | Backend + Auth + DB |
| **React Router** | التوجيه |

## 🚀 البدء السريع

### 1. استنساخ المشروع
```bash
git clone <repo-url>
cd money-tracker
```

### 2. تثبيت التبعيات
```bash
npm install
```

### 3. إعداد Supabase

1. أنشئ مشروع جديد على [Supabase](https://supabase.com)
2. اذهب إلى **SQL Editor** وانسخ محتوى `supabase/schema.sql` وشغله
3. من **Authentication → Sign In / Providers** فعّل **Anonymous Sign-Ins**
4. احصل على `Project URL` و `anon public key` من **Settings > API**

### 4. متغيرات البيئة
```bash
cp .env.example .env
```

عدل `.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. تشغيل التطوير
```bash
npm run dev
```

افتح `http://localhost:5173`

## 📦 النشر على Vercel

### الطريقة السريعة (GitHub + Vercel)
1. ادفع الكود لـ GitHub
2. اذهب لـ [Vercel](https://vercel.com) → **Add New Project**
3. اختر المستودع
4. أضف متغيرات البيئة:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. اضغط **Deploy** 🎉

### باستخدام Vercel CLI
```bash
npm i -g vercel
vercel login
vercel --prod
```

## 🗄 هيكل قاعدة البيانات

```sql
-- يتم تشغيله تلقائياً من supabase/schema.sql
profiles        -- ملفات المستخدمين
transactions    -- المعاملات (دخل/مصروف)
savings_goals   -- أهداف الادخار
```

جميع الجداول محمية بـ **Row Level Security** - كل مستخدم يرى بياناته فقط.

## 📁 هيكل المشروع

```
src/
├── components/
│   ├── ui/           # مكونات UI قابلة لإعادة الاستخدام
│   ├── Dashboard/    # مكونات لوحة التحكم
│   ├── Transactions/ # إدارة المعاملات
│   ├── Goals/        # أهداف الادخار
│   ├── Layout/       # التخطيط العام (Navbar)
│   └── MoneyAnimation.tsx  # أنيميشن 3D للفلوس
├── pages/            # صفحات التطبيق
├── store/            # Zustand store
├── lib/              # مكتبات مساعدة (Supabase, Utils)
└── App.tsx           # التطبيق الرئيسي مع التوجيه
```

## 🎨 التخصيص

### الألوان
عدّل `src/index.css` في قسم `@theme`:
```css
--color-gold: #f5c542;      /* اللون الذهبي الأساسي */
--color-green: #22c55e;     /* لون الدخل/النجاح */
--color-red: #ef4444;       /* لون المصروفات/الخطر */
```

### الفئات
أضف/عدّل الفئات في `src/lib/utils.ts`:
```typescript
export const CATEGORIES = {
  income: [...],
  expense: [...],
}
```

## 🔧 الأوامر المتاحة

```bash
npm run dev      # خادم التطوير
npm run build    # بناء للإنتاج
npm run preview  # معاينة البناء
npm run lint     # فحص الكود
```

## 📝 رخصة

MIT License - استخدمه بحرية في مشاريعك الشخصية والتجارية.

---

صنع بـ ❤️ لتسهيل إدارة المال الشخصي