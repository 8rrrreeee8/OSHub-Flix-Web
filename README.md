<p align="center">
  <img src="assets/logo.png" width="120" alt="OSHub Flix logo">
</p>

<h1 align="center">OSHub Flix</h1>

<p align="center">
  <b>فیلم و سریال فارسی، درخشان مثل طلا — مستقل، بدون ربات تلگرام، آماده برای Vercel رایگان.</b>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js">
  <img alt="React" src="https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript">
  <img alt="PWA" src="https://img.shields.io/badge/PWA-installable-D4AF37?style=for-the-badge">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-green?style=for-the-badge">
</p>

---

## ✨ OSHub Flix چیست؟

**OSHub Flix** یک وب‌اپ / PWA کامل فارسی و راست‌به‌چپ با تم **مشکی و طلایی** (`#000000` و `#D4AF37`) برای مرور، جست‌وجو و تماشای فیلم و سریال است.

- 🔓 **کاملاً مستقل و بدون قفل ورود** — بدون ربات تلگرام، بدون کد ورود، بدون حساب کاربری. کافی است صفحه را باز کنی و تماشا کنی.
- ⭐ **فهرست من و تاریخچهٔ تماشا روی دستگاه خودت** — در `localStorage` مرورگر ذخیره می‌شود (`oshub_flix_favorites` و `oshub_flix_history`)؛ روی آیفون، کامپیوتر و مرورگر تلویزیون مستقل کار می‌کند.
- 🎬 **کاتالوگ کامل** — فیلم‌ها، سریال‌ها، فصل‌ها و قسمت‌ها، ژانرها، کشورها، جست‌وجو، مرتب‌سازی بر اساس تازه‌ترین / سال ساخت / امتیاز IMDb، کارگردان و بازیگران.
- ▶️ **پخش در VLC و مرورگر** — تحویل لینک به VLC در iOS (x-callback)، اندروید (intent)، ویندوز (`.m3u` و فایل ثبت پروتکل) و دسکتاپ (`vlc://`) — به‌همراه دکمهٔ «پخش در مرورگر» برای فایل‌های قابل پخش در HTML5.
- 📱 **نصب‌پذیر (PWA)** — آیکن طلایی اختصاصی، راهنمای نصب برای آیفون و دسکتاپ، پوستهٔ آفلاین و فونت وزیرمتن.
- 🖼️ **پوسترهای اصلی** — تصویر تمام‌صفحهٔ جزئیات، پوستر واقعی را نشان می‌دهد نه کاور بریده‌شده.
- 🛡️ **حریم خصوصی** — کاتالوگ از طریق مسیرهای سرور خود Next.js (`/api/catalog` و `/api/art`) خوانده می‌شود تا مشکل CORS مرورگرها حل شود؛ هیچ داده‌ای به سرور شخص ثالث فرستاده نمی‌شود.

## ☁️ دیپلوی یک‌کلیکی روی Vercel (رایگان)

1. وارد [vercel.com](https://vercel.com) شو و با حساب GitHub خودت وارد شو.
2. دکمهٔ **Add New → Project** را بزن و مخزن `8rrrreeee8/OSHub-Flix-Web` را Import کن.
3. تنظیمات پیش‌فرض Next.js را دست نزن و **Deploy** را بزن — تمام! 🎉

> نیازی به هیچ متغیر محیطی (Environment Variable) یا دیتابیس یا ربات نیست. مسیرهای `/api/catalog`، `/api/art`، `/api/vlc` و بقیه روی Vercel Serverless (Node.js) کار می‌کنند.

## 📲 نصب روی دستگاه‌ها

### آیفون و آیپد (Safari)
1. لینک Vercel را در **Safari** باز کن.
2. دکمهٔ **Share (اشتراک‌گذاری)** را بزن.
3. **Add to Home Screen (افزودن به صفحهٔ اصلی)** را انتخاب کن و «Add» بزن.

### تلویزیون ال‌جی (webOS)
1. مرورگر **LG WebOS Browser** را باز کن و آدرس Vercel را وارد کن (Bookmark را بزن تا راحت‌تر برگردی).
2. کیفیت را انتخاب کن و از دکمه‌های «پخش در مرورگر تلویزیون» یا «VLC» استفاده کن.
3. برای نصب روی صفحهٔ اصلی تلویزیون می‌توان با ابزار webOS CLI از همین ریپو پکیج `.ipk` ساخت (اختیاری).

### ویندوز / مک / اندروید
- در Chrome یا Edge می‌توانی از آیکن نصب در نوار آدرس برنامه را نصب کنی.
- در ویندوز برای باز شدن مستقیم لینک‌ها در VLC فایل `public/vlc-protocol.reg` را یک بار اجرا کن.

## ▶️ نکتهٔ صادقانه دربارهٔ پخش در مرورگر

- **تب جدید، دور زدن Mixed Content:** لینک‌های ویدیو روی سرورهای دانلود با `http://` هستند ولی OSHub Flix روی `https://` باز می‌شود؛ مرورگرها پخش ویدیوی `http://` را داخل صفحهٔ `https://` (تگ `<video>`) مسدود می‌کنند. دکمهٔ **«باز کردن مستقیم در مرورگر (تب جدید)»** (هم در پنل پخش‌کننده و هم چیپ `↗ پخش مستقیم (تب جدید)` کنار هر کیفیت) لینک را در یک تب مستقل باز می‌کند و این محدودیت را ندارد — روی Chrome، Edge، Firefox، اندروید، Safari برای `.mp4` و مرورگر LG webOS TV کار می‌کند.
- **فقط با آی‌پی ایران:** سرورهای دانلود فقط از آی‌پی ایران پاسخ می‌دهند؛ اگر VPN روشن است خاموشش کن. (به همین دلیل پروکسی سمت Vercel جواب نمی‌دهد و عمداً ساخته نشده است.)
- **فایل‌های `.mkv` روی آیفون/آیپد:** تیزرها `.mp4` هستند ولی بیشتر فیلم‌های کامل `.mkv` (اغلب با کدک‌های AC3/HEVC/x264) هستند و Safari آیفون/آیپد به‌صورت داخلی MKV را پخش نمی‌کند. در این حالت دکمه‌های **VLC**، **Infuse** و **Outplayer** داخل پنل پخش‌کننده (یا کپی لینک و باز کردن در پلیر) را بزن. Chrome/Edge/Android/LG TV معمولاً `.mkv` با x264/AAC را در تب جدید پخش می‌کنند.
- **آینده:** اگر پخش واقعاً داخل صفحه (بدون تب جدید و روی آیفون) لازم شد، باید یک سرور میانی با آی‌پی ایران (مثلاً یک VPS ایرانی) با FFmpeg فایل را به HLS با کدک H.264/AAC تبدیل/پروکسی کند؛ Vercel خارج از ایران است و به سرورهای دانلود دسترسی ندارد.

## 🏃 اجرای محلی

نیازمند Node.js نسخهٔ ۲۲٫۱۸ یا بالاتر (نسخهٔ ۲۴ توصیه می‌شود).

```sh
npm ci
npm run build
npm start          # http://localhost:3000
```

برای توسعه: `npm run dev`. سرویس‌ورکر فقط در بیلد production فعال است. به‌صورت خروجی کاملاً استاتیک دیپلوی نکن؛ مسیرهای `/api/catalog` و `/api/art` روی سرور اجرا می‌شوند.

### متغیرهای محیطی (اختیاری)

| Variable            | Purpose                                                        |
| ------------------- | -------------------------------------------------------------- |
| `CCLOUD_API_ROOT`   | Optional HTTPS catalog root (including `/api`)                 |
| `CCLOUD_CLIENT_KEY` | Server-only catalog client key; empty = public client ID       |
| `CCLOUD_MIRRORS`    | Set to `0` to disable the fallback catalog endpoints           |

> نام متغیرها برای سازگاری با منابع کاتالوگ بالادستی حفظ شده است؛ اپ کاربرد دیگری از آن‌ها ندارد.

## 🗂️ ساختار پروژه

```
app/            صفحات، متادیتا، مانیفست و مسیرهای API (catalog، art، vlc، auth…)
components/     رابط کاربری: خانه، مرور، جست‌وجو، جزئیات، فهرست من، تنظیمات
lib/            مدل کاتالوگ، منطق پلتفرم‌ها/VLC، ذخیره‌سازی محلی، رنگ‌ها و برند
public/         آیکن‌ها، فاوآیکون، فونت‌ها، سرویس‌ورکر، فایل پروتکل VLC ویندوز
tests/          تست‌های قرارداد + تست WebKit آیفون
```

## ✅ تست‌ها

```sh
npm test           # contract tests
npm run typecheck  # TypeScript
npm run build      # production build
npm run test:ios   # Playwright WebKit (iPhone/iPad) checks
```

## 🎨 شخصی‌سازی

- **تم**: رنگ‌های اصلی در `app/style.css` (متغیرهای `--bg`، `--panel`، `--red`، `--accent`، `--gold`) تعریف شده‌اند.
- **آیکن و لوگو**: فایل‌های `assets/logo.png`، `public/icon-180.png`، `public/icon-192.png`، `public/icon-512.png` و `public/favicon.ico`.
- **شبکه‌های اجتماعی**: وقتی آیدی اینستاگرام / تلگرام / وب‌سایت OSHub Flix آماده شد، آن را در فایل `lib/brand.ts` در آرایهٔ `brand.links` اضافه کن:

```ts
export const brand = {
  name: "OSHub Flix",
  version: "3.0.0",
  links: [{ label: "اینستاگرام", url: "https://instagram.com/…" }],
};
```

لینک‌ها به‌طور خودکار در بخش «ارتباط با OSHub Flix» در تنظیمات نمایش داده می‌شوند.

## 🙏 اعتبار و مجوزها

- این پروژه بر پایهٔ پروژهٔ متن‌باز [frank-vpl/CCloud-PWA](https://github.com/frank-vpl/CCloud-PWA) ساخته شده که تحت مجوز **MIT** منتشر شده است (Copyright © 2026 Hossein Pira). فایل مجوز اصلی در `LICENSE` و `public/licenses/` حفظ شده است.
- فونت **وزیرمتن (Vazirmatn)** تحت مجوز **SIL Open Font License 1.1** است (`public/licenses/OFL-Vazirmatn.txt`).
- کاتالوگ از مسیرهای عمومی بالادستی خوانده می‌شود و حقوق فیلم‌ها، پوسترها و داده‌های آثار متعلق به صاحبان آن‌هاست.

## 📄 License

MIT — بر پایهٔ CCloud-PWA (MIT © 2026 Hossein Pira).
