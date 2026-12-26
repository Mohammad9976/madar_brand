from django.db import migrations

DEFAULTS = [
    ('⌘', 'طراحی وب‌سایت', 'اختصاصی، سریع و واکنش‌گرا؛ با هویتی که فقط مال شماست.'),
    ('◈', 'فروشگاه اینترنتی', 'ویترینی که مشتری در آن راحت می‌چرخد و راحت خرید می‌کند.'),
    ('✦', 'مشاوره دیجیتال', 'نمی‌دانید از کجا شروع کنید؟ مسیرش را با هم پیدا می‌کنیم.'),
]

def add(apps, schema_editor):
    Service = apps.get_model('core', 'Service')
    for i, (icon, title, description) in enumerate(DEFAULTS):
        Service.objects.create(icon=icon, title=title, description=description, order=i)

class Migration(migrations.Migration):
    dependencies = [('core', '0004_service')]
    operations = [migrations.RunPython(add, migrations.RunPython.noop)]
