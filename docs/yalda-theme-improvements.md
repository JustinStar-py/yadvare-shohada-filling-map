# بررسی و پیشنهادهای بهبود تم شب یلدا

> **مخاطب:** ایجنت یا توسعه‌دهنده‌ای که این بهبودها را پیاده می‌کند.
> **کامیت مبنا:** `4c2a254 feat: add Yalda night theme…`
> **فایل‌های فعلی تم:**
> - `src/lib/client/yalda.ts`: منطق تاریخ، فاز، hook `useYaldaTheme` و ذخیره در localStorage
> - `src/components/YaldaCountdown.tsx`: پیل شمارش معکوس
> - `src/components/YaldaScene.tsx`: سفره SVG پشت موشک
> - `src/components/HeroSection.tsx` (خطوط ۱۱۹ تا ۱۵۱): نمایش پیل، دکمه روشن/خاموش و صحنه
> - `src/app/page.tsx` (خطوط ۲۳ تا ۴۰ و ۹۱۶ و ۹۵۴ تا ۹۵۶): اتصال hook و `data-yalda`
> - `src/app/globals.css` (خطوط ۷۶۳ تا ۸۴۳ و ۵۷۵ تا ۵۷۸): توکن‌ها، keyframeها و reduced-motion

> [!IMPORTANT]
> این پروژه از نسخه‌ای از Next.js استفاده می‌کند که با داده‌های آموزشی مدل‌ها فرق دارد. قبل از استفاده از `cookies()`، `headers()` یا هر API سمت سرور، راهنمای مربوط را در `node_modules/next/dist/docs/` بخوانید (طبق `AGENTS.md`).

---

## ۰. جمع‌بندی وضعیت فعلی

**نقاط قوت:**
- سفره کاملاً با SVG و CSS ساخته شده و به WebGL اضافه‌ای نیاز ندارد. این کار هم سبک است و هم در lite mode درست غیرفعال می‌شود.
- انیمیشن‌ها فقط از transform و opacity استفاده می‌کنند و در `prefers-reduced-motion` خاموش می‌شوند.
- hook با `mounted` جلوی hydration mismatch را می‌گیرد و بین تب‌ها با رویداد `storage` همگام می‌شود.
- پالت رنگ (آلبالویی، انار، کهربایی و طلایی) با هویت بصری یادواره هماهنگ است.

**ضعف‌های اصلی (به ترتیب اولویت):**

| # | مشکل | محل | اولویت |
|---|---|---|---|
| 1 | تاریخ یلدا برای ۲۰۲۶ هاردکد شده و سال بعد تم کار نمی‌کند | `yalda.ts` خطوط ۴ و ۵ | P0 |
| 2 | ادمین کنترلی روی تم ندارد، در حالی که سایر قابلیت‌ها (صدا و انیمیشن) در پنل ادمین تاگل دارند | پنل ادمین و `campaign.ts` | P0 |
| 3 | پرش بصری (flash): تم تا بعد از mount خاموش است و صحنه یک‌باره ظاهر می‌شود | `useYaldaTheme` | P1 |
| 4 | attribute `data-yalda` روی ریشه صفحه گذاشته شده ولی در CSS هیچ استفاده‌ای ندارد و بقیه UI (دکمه صلوات، نوار پیشرفت و هدر) تغییری نمی‌کند | `page.tsx:916` | P1 |
| 5 | دو شمارش معکوس (یادواره و یلدا) در hero با هم رقابت می‌کنند و تمرکز کاربر را به هم می‌ریزند | `HeroSection.tsx:96-147` | P1 |
| 6 | صحنه سه‌بعدی موشک هیچ واکنشی به تم نشان نمی‌دهد | `ThreeRocketScene.tsx` | P2 |
| 7 | المان‌ها (دیوان حافظ و انار) تزئینی و غیرتعاملی هستند و فرصت مشارکت از دست می‌رود | `YaldaScene.tsx` | P2 |
| 8 | کلید localStorage سال ندارد، پس انتخاب «خاموش» امسال تم سال بعد را هم خاموش نگه می‌دارد | `YALDA_THEME_STORAGE_KEY` | P2 |
| 9 | وقتی صحنه در حالت cinematic با `opacity-0` پنهان است، انیمیشن‌های CSS همچنان اجرا می‌شوند | `YaldaScene.tsx:16-20` | P3 |
| 10 | IDهای گرادیان SVG سراسری هستند (`yalda-sofreh-fill` و غیره) و اگر کامپوننت دوبار رندر شود تداخل پیش می‌آید | `YaldaScene.tsx:59-125` | P3 |
| 11 | تستی وجود ندارد و راهی برای پیش‌نمایش فاز «night» قبل از موعد نیست | — | P2 |

---

## ۱. (P0) محاسبه خودکار تاریخ یلدا برای هر سال

شب یلدا همیشه **شب ۳۰ آذر** (غروب ۳۰ آذر تا طلوع ۱ دی) است. به جای هاردکد، آن را از تقویم شمسی محاسبه کنید. `Intl` با `calendar: "persian"` در همه مرورگرهای مدرن و در Node موجود است.

### پیاده‌سازی پیشنهادی (`src/lib/client/yalda.ts`)

```ts
const TEHRAN_TZ = "Asia/Tehran";
// ایران از ۱۴۰۱ ساعت تابستانی ندارد؛ آفست ثابت +03:30
const TEHRAN_OFFSET = "+03:30";

/** سال و ماه و روز شمسیِ یک لحظه را در منطقه زمانی تهران برمی‌گرداند. */
function getJalaliParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    timeZone: TEHRAN_TZ,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { jy: get("year"), jm: get("month"), jd: get("day") };
}

/**
 * تاریخ میلادی (YYYY-MM-DD) مربوط به ۳۰ آذرِ سال شمسیِ jy را پیدا می‌کند.
 * ۳۰ آذر همیشه بین ۲۰ تا ۲۲ دسامبر است، پس فقط همین سه روز را بررسی می‌کنیم.
 */
function findAzar30Gregorian(jy: number): string {
  const gy = jy + 621;
  for (const day of [20, 21, 22]) {
    const iso = `${gy}-12-${String(day).padStart(2, "0")}`;
    const { jy: y, jm, jd } = getJalaliParts(new Date(`${iso}T12:00:00${TEHRAN_OFFSET}`));
    if (y === jy && jm === 9 && jd === 30) return iso;
  }
  throw new Error(`Azar 30 not found for ${jy}`);
}

export interface YaldaWindow {
  jalaliYear: number;
  startMs: number; // غروب ۳۰ آذر، ساعت ۱۸:۰۰ تهران
  endMs: number;   // طلوع ۱ دی، ساعت ۰۶:۰۰ تهران
}

/** پنجره یلدای «جاری»: اگر یلدای امسال گذشته باشد، یلدای سال بعد را برمی‌گرداند. */
export function getYaldaWindow(now: number = Date.now()): YaldaWindow {
  const { jy } = getJalaliParts(new Date(now));
  for (const year of [jy, jy + 1]) {
    const iso = findAzar30Gregorian(year);
    const startMs = Date.parse(`${iso}T18:00:00${TEHRAN_OFFSET}`);
    const endMs = startMs + 12 * 60 * 60 * 1000;
    // یک روز بعد از پایان یلدا هم پنجره امسال را نگه می‌داریم تا فاز "after" قابل نمایش باشد
    if (now < endMs + 24 * 60 * 60 * 1000) return { jalaliYear: year, startMs, endMs };
  }
  throw new Error("unreachable");
}
```

سپس `getYaldaPhase` و `getYaldaRemaining` و `isYaldaSeason` را بازنویسی کنید تا از `getYaldaWindow(now)` استفاده کنند و ثابت‌های `YALDA_TARGET_MS` و `YALDA_END_MS` حذف شوند.

**تعریف «فصل یلدا»:** الان `isYaldaSeason` از هر زمانی تا پایان یلدا `true` است، یعنی اگر سایت در خرداد باز شود هم تم روشن است. پیشنهاد این است که فصل را **۱۴ روز قبل تا ۱ روز بعد** از یلدا در نظر بگیرید:

```ts
const SEASON_LEAD_MS = 14 * 24 * 60 * 60 * 1000;
export function isYaldaSeason(now = Date.now()) {
  const w = getYaldaWindow(now);
  return now >= w.startMs - SEASON_LEAD_MS && now < w.endMs + 24 * 60 * 60 * 1000;
}
```

**معیار پذیرش:**
- برای `now = 2026-12-21T19:00+03:30` خروجی `phase === "night"` باشد.
- برای `now = 2027-12-01` پنجره به ۳۰ آذر ۱۴۰۶ (۲۱ دسامبر ۲۰۲۷) اشاره کند.
- `getYaldaRemaining` در فاز «night» صفر برگرداند.

---

## ۲. (P0) کنترل تم از پنل ادمین

قابلیت‌های قبلی مثل `enable360Rotation` و `enableAmbientSound` از طریق `settings` و SSE کنترل می‌شوند. تم یلدا هم باید همین الگو را دنبال کند.

### ۲.۱ اسکیما (`src/types/campaign.ts`)

```ts
export const SeasonalThemeModeSchema = z.enum(["auto", "on", "off"]);

// داخل CampaignSettingsSchema:
yaldaThemeMode: SeasonalThemeModeSchema.optional(),      // پیش‌فرض: "auto"
yaldaAllowUserToggle: z.boolean().optional(),            // پیش‌فرض: true
yaldaGreeting: z.string().max(140).optional(),           // متن پیل در شب یلدا
```

همین فیلدها را به `PublicStateSchema.settings` در `src/lib/client/campaign-contract.ts` اضافه کنید. مقادیر پیش‌فرض باید در `db.ts` و `db-postgres.ts` (ستون JSON تنظیمات) ست شوند.

### ۲.۲ منطق تصمیم‌گیری (یک تابع خالص و تست‌پذیر)

```ts
export function resolveYaldaEnabled(opts: {
  adminMode: "auto" | "on" | "off";
  allowUserToggle: boolean;
  userOverride: boolean | null; // از localStorage
  inSeason: boolean;
}): boolean {
  if (opts.adminMode === "off") return false;
  if (opts.allowUserToggle && opts.userOverride !== null) return opts.userOverride;
  if (opts.adminMode === "on") return true;
  return opts.inSeason;
}
```

وقتی `adminMode === "off"` است یا `allowUserToggle === false`، دکمه «تم یلدا» در hero نباید نمایش داده شود.

### ۲.۳ UI ادمین (`src/app/admin/page.tsx`)

یک کارت کنار کارت «مدیریت صدا» اضافه کنید که همان الگوی بصری را داشته باشد:
- Segmented control سه‌حالته: **خودکار (بر اساس تقویم)** / **همیشه روشن** / **خاموش**
- سوئیچ «کاربر بتواند تم را خاموش یا روشن کند»
- input متن تبریک (پیش‌فرض: «شب یلدا را با یاد شهدا به صبح می‌رسانیم»)
- نمایش فقط‌خواندنی: «یلدای بعدی: دوشنبه ۳۰ آذر ۱۴۰۵، ساعت ۱۸:۰۰ (X روز دیگر)» که از `getYaldaWindow` محاسبه می‌شود
- ذخیره فوری با Toast، دقیقاً مثل تاگل‌های صدا

---

## ۳. (P1) حذف پرش بصری هنگام لود

الان `enabled` تا بعد از `useEffect` برابر `false` است، پس کاربری که تم برایش روشن است ابتدا صفحه عادی را می‌بیند و بعد سفره ظاهر می‌شود.

**راه‌حل پیشنهادی (ساده و بدون سرور):** صحنه را با یک fade-in نرم وارد کنید تا ظاهرشدنش طبیعی به نظر برسد و پرش حس نشود:

```tsx
// HeroSection.tsx
<div
  className={`transition-opacity duration-700 ${yaldaEnabled ? "opacity-100" : "opacity-0"}`}
  aria-hidden="true"
>
  {yaldaMounted && yaldaEnabled && <YaldaScene isCinematicActive={isCinematicActive} />}
</div>
```

**راه‌حل کامل (اختیاری):** ترجیح کاربر را به جای localStorage در کوکی `yalda_theme=on|off` ذخیره کنید، آن را در `layout.tsx` یا server component بخوانید و `data-yalda` را روی `<html>` در SSR ست کنید. قبل از این کار حتماً مستند `cookies()` را در `node_modules/next/dist/docs/` بخوانید. این روش ممکن است کش استاتیک صفحه را از بین ببرد، پس فقط وقتی پیاده کنید که صفحه از قبل dynamic باشد.

---

## ۴. (P1) استفاده واقعی از `data-yalda` برای تم‌دهی کل UI

`page.tsx:916` مقدار `data-yalda="on"` را روی div ریشه می‌گذارد، ولی هیچ selectorی از آن استفاده نمی‌کند. با چند توکن CSS می‌شود کل UI را بدون دست‌زدن به کامپوننت‌ها هماهنگ کرد.

### ۴.۱ توکن‌های قابل override (در `globals.css`)

ابتدا رنگ‌های اکسنت فعلی را که در کامپوننت‌ها هاردکد شده‌اند (مثل `amber-400` در دکمه صلوات و نوار پیشرفت) به متغیر تبدیل کنید:

```css
:root {
  --accent: #f59e0b;          /* amber-500 */
  --accent-soft: rgba(245, 158, 11, 0.2);
  --accent-glow: rgba(245, 158, 11, 0.45);
  --surface-tint: transparent;
}

[data-yalda="on"] {
  --accent: #dc2626;          /* انار */
  --accent-soft: rgba(220, 38, 38, 0.18);
  --accent-glow: rgba(251, 191, 36, 0.5); /* هاله طلایی */
  --surface-tint: rgba(42, 14, 20, 0.35);
}
```

### ۴.۲ نمونه اعمال روی دکمه صلوات (`SalawatButton.tsx`)

```tsx
// قبل:
className="... bg-gradient-to-b from-amber-400 to-amber-600 shadow-amber-500/40"
// بعد:
className="... salawat-btn"
```

```css
.salawat-btn {
  background: linear-gradient(180deg, color-mix(in oklab, var(--accent) 80%, white), var(--accent));
  box-shadow: 0 10px 30px var(--accent-glow);
}
[data-yalda="on"] .salawat-btn {
  /* حاشیه ترمه‌ای طلایی ظریف */
  outline: 1px dashed rgba(251, 191, 36, 0.55);
  outline-offset: 4px;
}
```

### ۴.۳ فهرست المان‌هایی که باید تم بگیرند
1. دکمه اصلی صلوات (گرادیان انار و هاله طلایی)
2. نوار یا حلقه پیشرفت سوخت (رنگ پرشدن انار)
3. پیل‌های hero و هدر (حاشیه طلایی و پس‌زمینه آلبالویی)
4. `selection:bg-amber-500` در ریشه صفحه که به `var(--accent)` تبدیل شود
5. Toastها و مودال اشتراک‌گذاری (یک نوار باریک ترمه در بالای مودال)

> [!TIP]
> فقط **رنگ** را عوض کنید، نه layout را. این‌طوری تم تزئینی باقی می‌ماند و ریسک شکستن ریسپانسیو صفر است.

---

## ۵. (P1) ادغام دو شمارش معکوس در hero

الان پیل «X روز مانده تا یادواره» و پیل «شمارش معکوس تا شب یلدا» (با ثانیه‌شمار قرمز) زیر هم قرار دارند. ثانیه‌شمار متحرک توجه را از پیام اصلی سایت (یادواره و صلوات) می‌گیرد.

**پیشنهاد:**
- در فاز `before`: ثانیه را حذف کنید و فقط **روز و ساعت** را نشان دهید. اگر کمتر از ۲۴ ساعت مانده بود، دقیقه را هم اضافه کنید.
- پیل یلدا را **کوچک‌تر و ثانویه** کنید: یک خط تک‌سطری مثل `🍉 ۱۲ روز تا یلدا` بدون کاشی‌های جداگانه.
- در فاز `night`: پیل به یک پیام عاطفی و هماهنگ با یادواره تبدیل شود که از `yaldaGreeting` ادمین خوانده می‌شود.

```tsx
// YaldaCountdown.tsx (فاز before، نسخه فشرده)
const { days, hours, minutes } = snapshot.remaining;
const label =
  days > 0
    ? `${toPersianDigits(days)} روز و ${toPersianDigits(hours)} ساعت تا شب یلدا`
    : `${toPersianDigits(hours)} ساعت و ${toPersianDigits(minutes)} دقیقه تا شب یلدا`;

return (
  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#2a0e14]/80 border border-amber-400/25 text-amber-200/90">
    <PomegranateIcon className="w-3.5 h-3.5" />
    {label}
  </span>
);
```

با این تغییر، `setInterval` را هم از ۱ ثانیه به **۳۰ ثانیه** برسانید و در فاز night آن را متوقف کنید.

---

## ۶. (P2) واکنش صحنه سه‌بعدی به تم

موشک یا پهپاد در مرکز توجه است، ولی الان هیچ نشانی از یلدا ندارد. پیشنهادها به ترتیب سادگی:

### ۶.۱ پاس دادن prop
```tsx
// HeroSection.tsx → ParallaxRocket → ThreeRocketScene
<ParallaxRocket ... seasonalTheme={yaldaEnabled ? "yalda" : null} />
```
داخل `ThreeRocketScene` از یک ref استفاده کنید (مثل `modelRef`) تا تغییر تم صحنه را از نو نسازد.

### ۶.۲ نور گرم شمع
```ts
const yaldaWarmLight = new THREE.PointLight(0xf59e0b, 0, 6, 2);
yaldaWarmLight.position.set(0, -1.2, 1.5); // پایین و جلوی موشک، هم‌جهت با شمع‌های سفره
scene.add(yaldaWarmLight);

// در حلقه animate:
const target = themeRef.current === "yalda" ? 1.4 + Math.sin(t * 7.3) * 0.12 : 0;
yaldaWarmLight.intensity += (target - yaldaWarmLight.intensity) * 0.08;
```
نوسان کوچک `sin` حس لرزش شعله شمع را بازسازی می‌کند و با انیمیشن CSS `yaldaCandleFlicker` هماهنگ است.

### ۶.۳ رنگ سوخت انار (اختیاری و با تأیید کاربر)
در تم یلدا، رنگ سوخت را برای همه مدل‌ها به‌جز ریحانه به انار درخشان تغییر دهید: `fuelColor: "#dc2626"` و `fuelEmissive: "#991b1b"`. این کار را با lerp رنگ در حلقه انجام دهید، نه با ساخت دوباره متریال.

> [!WARNING]
> کاربر قبلاً درباره رنگ سوخت شاهد ۱۳۶ (نارنجی) نظر صریح داده است. این مورد را **پشت یک تاگل ادمین** (`yaldaTintFuel`) و به‌صورت پیش‌فرض خاموش پیاده کنید.

### ۶.۴ برف بسیار ملایم (آغاز زمستان)
یلدا شب اول زمستان است. یک لایه برف سبک در `AtmosphereCanvas` (نه در Three) با حداکثر ۴۰ ذره روی دسکتاپ، ۱۵ ذره روی موبایل و هیچ ذره‌ای در lite mode. پیش‌فرض این لایه هم خاموش باشد و تاگل ادمین داشته باشد (`yaldaSnow`)، چون ممکن است با ستاره‌ها شلوغ شود.

---

## ۷. (P2) تعامل: فال حافظ و دانه‌های انار

### ۷.۱ فال حافظ با کلیک روی کتاب
الان دیوان حافظ در `YaldaScene.tsx:301-341` داخل یک لایه `pointer-events-none` قرار دارد. یک **دکمه شفاف** (نه SVG تعاملی) روی همان ناحیه بگذارید:

```tsx
// خارج از svg، در همان wrapper با position: absolute
<button
  type="button"
  onClick={() => setFalOpen(true)}
  className="pointer-events-auto absolute bottom-[18%] right-[12%] w-24 h-16 rounded-xl focus-visible:ring-2 focus-visible:ring-amber-300"
  aria-label="گرفتن فال حافظ"
/>
```

- داده‌ها: فایل `src/data/hafez-yalda.json` شامل ۳۰ تا ۴۰ بیت منتخب با فیلدهای `{ id, verse: [string, string], ghazalNo }`. **متن ابیات باید از منبع معتبر (تصحیح قزوینی و غنی) کپی و بازبینی شود. ایجنت نباید بیت از حافظه بسازد.**
- انتخاب: `verses[hash(dateKey + deviceId) % verses.length]` تا هر کاربر در هر شب یک فال ثابت ببیند.
- مودال: از الگوی مودال‌های موجود (`emil-modal-content`) استفاده کنید. فونت نستعلیق اختیاری است و اگر اضافه شد فقط با `next/font` و `display: swap` بارگذاری شود.
- دکمه «اشتراک فال» از `ShareModal` موجود استفاده کند و متن زیر را بفرستد: `فال یلدای من در یادواره شهدا: «…» — yar76.ir`

### ۷.۲ «هر صلوات، یک دانه انار»
پیوند مستقیم تم با هسته سایت:
- در شب یلدا (فاز night)، با هر صلوات موفق (`onSalawatSuccess`) یک دانه انار SVG کوچک از دکمه به سمت کاسه یا انار سفره پرواز کند (فقط transform و opacity، با مدت ~۶۰۰ms).
- یک شمارنده کوچک کنار پیل: `۱٬۲۴۰ دانه انار به یاد شهدا` که همان `currentCount` امروز است و به داده جدیدی نیاز ندارد.
- در lite mode و reduced-motion انیمیشن حذف شود و فقط عدد آپدیت شود.

---

## ۸. (P2) لحن و محتوا

این سایت یادواره شهداست. تم یلدا باید **گرم و یادبودی** باشد، نه صرفاً جشنی.

| الان | پیشنهاد |
|---|---|
| «یلدا مبارک — امشب شب یلداست» | «شب یلدا را با یاد شهدا به صبح می‌رسانیم» |
| «شمارش معکوس تا شب یلدا» | «۱۲ روز تا بلندترین شب سال» |
| (نیست) | در فاز `after` به مدت ۱ روز: «یلدا گذشت؛ روزها بلندتر و نزدیک‌تر به یادواره» |

متن‌ها را در یک ثابت جمع کنید (`YALDA_COPY` در `yalda.ts`) تا ادمین بتواند متن اصلی را override کند.

---

## ۹. (P2) کلید localStorage وابسته به سال

```ts
export function getYaldaStorageKey(now = Date.now()) {
  return `yadvare-yalda-theme-${getYaldaWindow(now).jalaliYear}`; // مثلاً yadvare-yalda-theme-1405
}
```
در `onStorage` هم به جای مقایسه با ثابت، با `getYaldaStorageKey()` مقایسه کنید. کلید قدیمی `yadvare-yalda-theme` را یک‌بار پاک کنید (migration ساده داخل `useEffect`).

---

## ۱۰. (P3) کارایی و پاکیزگی کد

### ۱۰.۱ توقف انیمیشن‌ها وقتی صحنه پنهان است
```tsx
// YaldaScene.tsx: روی wrapper ریشه
style={{ animationPlayState: isCinematicActive ? "paused" : "running" }}
```
```css
/* globals.css */
[data-yalda-paused="true"] .yalda-glow-pulse,
[data-yalda-paused="true"] .yalda-pomegranate-sway,
[data-yalda-paused="true"] .yalda-candle-flicker,
[data-yalda-paused="true"] .yalda-candle-halo {
  animation-play-state: paused;
}
```
و روی wrapper: `data-yalda-paused={isCinematicActive || undefined}`. بهتر از این: بعد از پایان transition (۷۰۰ms) صحنه را کامل unmount کنید.

همچنین وقتی تب در پس‌زمینه است (`document.visibilityState === "hidden"`) همین attribute را ست کنید. پروژه قبلاً visibility management دارد (کامیت `b86d3c2`)، پس از همان hook استفاده کنید.

### ۱۰.۲ IDهای یکتای SVG
```tsx
const uid = React.useId().replace(/:/g, "");
const id = (name: string) => `${name}-${uid}`;
// <linearGradient id={id("sofreh")} …>  و  fill={`url(#${id("sofreh")})`}
```

### ۱۰.۳ جداکردن SVG
فایل ۳۹۰ خطی را به زیرکامپوننت‌های `<Pomegranates/>`، `<Watermelon/>`، `<HafezBook/>`، `<NutBowl/>` و `<Candle variant="lantern" | "stick"/>` در پوشه `src/components/yalda/` بشکنید. شمع دو بار تکرار شده و با یک کامپوننت پارامتری می‌شود ~۵۰ خط را حذف کرد.

### ۱۰.۴ موبایل و safe-area
`bottom-[82px]` و `h-[138px]` هاردکد شده‌اند. روی iPhone با home indicator از `calc(82px + env(safe-area-inset-bottom))` استفاده کنید. روی صفحه‌های کوتاه (`max-height: 640px`) سفره را با `h-[20vh]` کوچک‌تر کنید تا با دکمه صلوات هم‌پوشانی نداشته باشد.

---

## ۱۱. (P2) تست و پیش‌نمایش

### ۱۱.۱ پارامتر پیش‌نمایش برای QA
```ts
// yalda.ts
function getPreviewNow(): number | null {
  if (typeof window === "undefined") return null;
  const p = new URLSearchParams(window.location.search).get("yaldaPreview");
  if (p === "night") return getYaldaWindow().startMs + 60 * 60 * 1000;
  if (p === "before") return getYaldaWindow().startMs - 3 * 24 * 60 * 60 * 1000;
  if (p === "after") return getYaldaWindow().endMs + 60 * 60 * 1000;
  return null;
}
```
همه توابع فاز از `getPreviewNow() ?? Date.now()` استفاده کنند. این پارامتر فقط وقتی فعال باشد که `process.env.NODE_ENV !== "production"` است یا کاربر ادمین است.

### ۱۱.۲ تست واحد (`src/lib/client/yalda.test.ts`)
```ts
import { describe, it, expect } from "vitest";
import { getYaldaWindow, getYaldaPhase, resolveYaldaEnabled } from "./yalda";

const at = (iso: string) => Date.parse(iso);

describe("getYaldaWindow", () => {
  it("1405 → 2026-12-21 18:00 Tehran", () => {
    const w = getYaldaWindow(at("2026-12-01T12:00:00+03:30"));
    expect(new Date(w.startMs).toISOString()).toBe("2026-12-21T14:30:00.000Z");
    expect(w.jalaliYear).toBe(1405);
  });
  it("rolls to next year after Yalda", () => {
    expect(getYaldaWindow(at("2027-01-15T12:00:00+03:30")).jalaliYear).toBe(1406);
  });
});

describe("getYaldaPhase", () => {
  it("night between 18:00 and 06:00", () => {
    expect(getYaldaPhase(at("2026-12-21T23:00:00+03:30"))).toBe("night");
    expect(getYaldaPhase(at("2026-12-22T06:00:01+03:30"))).toBe("after");
  });
});

describe("resolveYaldaEnabled", () => {
  it("admin off wins over user override", () => {
    expect(resolveYaldaEnabled({ adminMode: "off", allowUserToggle: true, userOverride: true, inSeason: true })).toBe(false);
  });
});
```
> اگر vitest در پروژه نصب نیست، قبل از نصب از کاربر بپرسید یا تست‌ها را با `node:test` بنویسید.

---

## ۱۲. ترتیب پیشنهادی پیاده‌سازی و کامیت‌ها

| مرحله | کار | کامیت پیشنهادی |
|---|---|---|
| 1 | بخش ۱ و ۹ و ۱۱ (تاریخ پویا، کلید سالانه و تست) | `feat(yalda): compute Yalda window from Jalali calendar each year` |
| 2 | بخش ۲ (اسکیما، سرویس و پنل ادمین) | `feat(admin): add Yalda theme mode controls` |
| 3 | بخش ۴ و ۵ (توکن‌های CSS و ادغام countdown) | `style(yalda): theme global accents via data-yalda and compact countdown` |
| 4 | بخش ۳ و ۱۰ (fade-in، کارایی و refactor SVG) | `perf(yalda): pause hidden animations, unique SVG ids, split scene` |
| 5 | بخش ۸ (لحن و متن‌ها) | `content(yalda): memorial-toned copy with admin override` |
| 6 | بخش ۶ (نور گرم سه‌بعدی، با تاگل‌ها) | `feat(scene): warm candle light for Yalda theme` |
| 7 | بخش ۷ (فال حافظ و دانه انار) | `feat(yalda): Hafez fal modal and pomegranate seed salawat feedback` |

**بعد از هر مرحله:**
- `npx tsc --noEmit` و `npm run lint` با صفر خطا اجرا شوند.
- بررسی دستی با `?yaldaPreview=before|night|after` روی دسکتاپ و موبایل (۳۷۵px) انجام شود.
- بررسی با `prefers-reduced-motion` و lite mode انجام شود.
- **`git push` انجام نشود.**
