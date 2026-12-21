# Shirto Store — متجر أونلاين

متجر ملابس عربي (RTL) بتجربة طلب من 4 سلايدات: البراند → الموديلات والأسعار → بيانات العميل → التأكيد على واتساب + جدول أسعار الشحن للمحافظات. لوحة إدارة كاملة في `/admin` لإضافة الموديلات والأسعار والطلبات وأسعار الشحن.

## التشغيل محليًا

```bash
npm install
npm run dev
```

افتح `http://localhost:3000` — و`/admin` لإنشاء حساب الإدارة لأول مرة.

## النشر على رابط حقيقي (Vercel — مجاني)

### 1) ارفع الكود على GitHub
- أنشئ مستودعًا جديدًا على GitHub وارفع المشروع إليه.

### 2) أنشئ قاعدة بيانات سحابية (Neon — مجاني)
- سجّل في [neon.tech](https://neon.tech) وأنشئ مشروعًا جديدًا.
- انسخ رابط الاتصال (Connection string) — هيكون شكله:
  `postgresql://user:password@host/dbname?sslmode=require`

### 3) انشر على Vercel
- سجّل في [vercel.com](https://vercel.com) واختار **Add New → Project** واربط مستودع GitHub.
- في **Environment Variables** أضف:
  - `DATABASE_URL` = رابط Neon
  - `NEXT_PUBLIC_SITE_URL` = `https://your-domain.vercel.app` (هنغيّره بعد ربط الدومين)
- اضغط **Deploy** — هتاخد رابط شغال زي `your-project.vercel.app`.

### 4) اربط دومين خاص (اختياري)
- Vercel → مشروعك → **Settings → Domains** → أضف الدومين (اشترِ واحدًا من أي شركة استضافة).
- بعد الربط، حدّث `NEXT_PUBLIC_SITE_URL` في Vercel إلى الدومين الجديد وأعد النشر.

### 5) ارفع الموقع على جوجل (Google Search Console)
- ادخل [Google Search Console](https://search.google.com/search-console) وسجّل الدومين.
- أكّد الملكية (DNS أو ملف HTML).
- من **Sitemaps** أضف: `sitemap.xml`
- اطلب فهرسة الصفحة الرئيسية — جوجل هيبدأ يزور المتجر والموديلات تلقائيًا.

## ملاحظات مهمة
- قاعدة البيانات المحلية في بيئة التطوير دي للتجربة فقط — في الإنتاج لازم `DATABASE_URL` لقاعدة سحابية.
- رقم الواتساب ورسوم الشحن وأسعار المحافظات بتتظبط من لوحة التحكم `/admin` من غير ما تعدّل الكود.
- الصور المرفوعة من اللوحة بتتحفظ في مجلد `public/uploads` — على Vercel تُحفظ مؤقتًا؛ للاستخدام الدائم يُفضّل ربط تخزين سحابي (Cloudinary/S3) لاحقًا.
