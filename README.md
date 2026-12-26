# وب‌سایت مدار | Django

قالب فارسی و راست‌چین برای استودیوی دیجیتال مدار، همراه با فرم ثبت درخواست و پنل مدیریت.

## پیش‌نیاز
- Python 3.10 یا جدیدتر
- pip

## راه‌اندازی محلی
```bash
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS / Linux:
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
سایت: http://127.0.0.1:8000/
پنل مدیریت: http://127.0.0.1:8000/admin/

## بک‌اند چه کاری انجام می‌دهد؟
- فرم تماس با اعتبارسنجی اولیه سمت سرور
- ذخیره درخواست‌ها در SQLite از طریق مدل `Lead`
- مشاهده، جست‌وجو، فیلتر و علامت‌گذاری درخواست‌ها در Django Admin

## قبل از انتشار واقعی
1. `SECRET_KEY` را از متغیر محیطی بخوانید و مقدار فعلی را عوض کنید.
2. `DEBUG = False` و `ALLOWED_HOSTS` را متناسب با دامنه تنظیم کنید.
3. HTTPS، ایمیل اعلان درخواست‌ها، بک‌آپ دیتابیس و سرویس استاتیک را پیکربندی کنید.
4. فونت و کتابخانه‌ی سه‌بعدی داخل `static` هستند و از CDN چیزی بارگذاری نمی‌شود.

این پروژه یک نقطه شروع قابل اجراست، نه نسخه‌ی آماده‌ی استقرار بدون تنظیمات امنیتی و زیرساختی.

## تغییر انیمیشن‌ها
سورس انیمیشن در `frontend/main.js` است. بعد از تغییر، دوباره بساز:
```bash
npm i three@0.160.0 esbuild
npx esbuild frontend/main.js --bundle --minify --outfile=static/js/main.js
```

## محصولات
1. `pip install -r requirements.txt` و بعد `python manage.py migrate`
2. با `python manage.py createsuperuser` کاربر بسازید و به `/admin/` بروید.
3. در بخش «محصولات» چهار محصول نمونه هست؛ ویرایش یا حذفشان کنید و محصولات خودتان را اضافه کنید.
4. تصویر هر محصول (۱۲۸۰×۸۰۰) روی لپ‌تاپ نمایش داده می‌شود و رنگ انتخابی، رنگ صحنه‌ی آن است.

در حالت `DEBUG = False` فایل‌های پوشه‌ی `media` را باید وب‌سرور (مثلاً Nginx) سرو کند.

## خدمات
در `/admin/` بخش «خدمات» هر خدمت جدیدی (سئو، گرافیک و ...) را اضافه کنید. کارت آن، نوار متحرک و فهرست فرم خودکار به‌روز می‌شوند.
