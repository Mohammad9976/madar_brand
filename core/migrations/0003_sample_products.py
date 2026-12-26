from django.db import migrations

SAMPLES = [
    ('سایت فروشگاهی', 'ویترینی که می‌فروشد', 'محصولاتتان را زیبا بچینید تا مشتری راحت انتخاب و خرید کند.', 'ویترین محصول\nسبد خرید\nمناسب موبایل', '#8417ff'),
    ('سایت شرکتی', 'اعتبار، در اولین نگاه', 'خدمات، تیم و داستان کسب‌وکارتان را حرفه‌ای معرفی کنید.', 'صفحه خدمات\nمعرفی تیم\nفرم تماس', '#0a84ff'),
    ('سایت نوبت‌دهی', 'وقت مشتری، دست خودش', 'مشتری آنلاین زمان دلخواهش را انتخاب و درخواست ثبت می‌کند.', 'انتخاب زمان\nثبت درخواست\nمدیریت نوبت', '#00b386'),
    ('سایت شخصی', 'خودت را نشان بده', 'صفحه‌ای مخصوص معرفی شما و نمونه‌کارهایتان.', 'گالری نمونه‌کار\nمعرفی\nراه‌های ارتباط', '#ff2e88'),
]

def add(apps, schema_editor):
    Product = apps.get_model('core', 'Product')
    for i, (name, tagline, description, features, color) in enumerate(SAMPLES):
        Product.objects.create(name=name, tagline=tagline, description=description, features=features, color=color, order=i)

class Migration(migrations.Migration):
    dependencies = [('core', '0002_product')]
    operations = [migrations.RunPython(add, migrations.RunPython.noop)]
