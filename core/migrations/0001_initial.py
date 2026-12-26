from django.db import migrations, models

class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name='Lead',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=120, verbose_name='نام')),
                ('phone', models.CharField(max_length=120, verbose_name='راه ارتباطی')),
                ('service', models.CharField(blank=True, max_length=120, verbose_name='نوع پروژه')),
                ('message', models.TextField(blank=True, verbose_name='توضیحات')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='زمان ثبت')),
                ('is_contacted', models.BooleanField(default=False, verbose_name='پیگیری شده')),
            ],
            options={'verbose_name': 'درخواست همکاری', 'verbose_name_plural': 'درخواست‌های همکاری', 'ordering': ['-created_at']},
        ),
    ]
