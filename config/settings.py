from pathlib import Path
import os
import shutil
import urllib.parse

BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = os.environ.get('SECRET_KEY', 'django-insecure-change-this-before-production-madar')
DEBUG = os.environ.get('DEBUG', 'False').lower() in ('true', '1', 'yes')


def env_list(name):
    return [item.strip() for item in os.environ.get(name, '').split(',') if item.strip()]


ALLOWED_HOSTS = [
    '127.0.0.1',
    'localhost',
    'manhwalab.ir',
    'www.manhwalab.ir',
    '.manhwalab.ir',
    'madartm.ir',
    'www.madartm.ir',
    '.madartm.ir',
    '.vercel.app',
] + env_list('ALLOWED_HOSTS')

# برای سازگاری با پروکسی Vercel و دامنه اصلی
CSRF_TRUSTED_ORIGINS = [
    'https://manhwalab.ir',
    'https://www.manhwalab.ir',
    'https://madartm.ir',
    'https://www.madartm.ir',
    'https://*.vercel.app',
] + env_list('CSRF_TRUSTED_ORIGINS')

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'core',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [{
    'BACKEND': 'django.template.backends.django.DjangoTemplates',
    'DIRS': [BASE_DIR / 'templates'],
    'APP_DIRS': True,
    'OPTIONS': {
        'context_processors': [
            'django.template.context_processors.request',
            'django.contrib.auth.context_processors.auth',
            'django.contrib.messages.context_processors.messages',
        ],
    },
}]

WSGI_APPLICATION = 'config.wsgi.application'

def build_database():
    parsed = urllib.parse.urlparse(os.environ['DATABASE_URL']) if os.environ.get('DATABASE_URL') else None
    if parsed and parsed.scheme.startswith('postgres'):
        return {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': parsed.path.lstrip('/'),
            'USER': parsed.username,
            'PASSWORD': parsed.password,
            'HOST': parsed.hostname,
            'PORT': parsed.port or 5432,
        }
    path = BASE_DIR / 'db.sqlite3'
    if os.environ.get('VERCEL') == '1' and not os.access(path, os.W_OK):
        # کد Vercel فقط-خواندنی است؛ پایگاه داده را به یک پوشه‌ی نوشتنی منتقل می‌کنیم
        writable = Path(os.environ.get('TMPDIR', '/tmp')) / 'db.sqlite3'
        if path.exists() and not writable.exists():
            shutil.copyfile(path, writable)
        path = writable
    return {'ENGINE': 'django.db.backends.sqlite3', 'NAME': path}


DATABASES = {'default': build_database()}

AUTH_PASSWORD_VALIDATORS = []
# روی سرورلس هر نمونه‌ی تابع فایل sqlite جدا می‌بیند، پس سشن را در کوکی امضاشده نگه می‌داریم
SESSION_ENGINE = 'django.contrib.sessions.backends.signed_cookies'

LANGUAGE_CODE = 'fa-ir'
TIME_ZONE = 'Asia/Tehran'
USE_I18N = True
USE_TZ = True

STATIC_URL = '/static/'
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'
STATICFILES_DIRS = [BASE_DIR / 'static']
STATIC_ROOT = BASE_DIR / 'staticfiles'

# نام هاش‌خورده برای فایل‌های استاتیک => کش دائمی مرورگر بدون نگرانی از فایل قدیمی
STORAGES = {
    'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
    'staticfiles': {
        'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage' if DEBUG
        else 'django.contrib.staticfiles.storage.ManifestStaticFilesStorage',
    },
}

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# برای Vercel و پشت پروکسی
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
USE_X_FORWARDED_HOST = True
