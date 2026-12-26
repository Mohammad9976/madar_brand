from django.core.validators import RegexValidator
from django.db import models

class Lead(models.Model):
    name = models.CharField('نام', max_length=120)
    phone = models.CharField('راه ارتباطی', max_length=120)
    service = models.CharField('نوع پروژه', max_length=120, blank=True)
    message = models.TextField('توضیحات', blank=True)
    created_at = models.DateTimeField('زمان ثبت', auto_now_add=True)
    is_contacted = models.BooleanField('پیگیری شده', default=False)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'درخواست همکاری'
        verbose_name_plural = 'درخواست‌های همکاری'

    def __str__(self):
        return f'{self.name} — {self.phone}'


class Product(models.Model):
    name = models.CharField('نام محصول', max_length=60)
    tagline = models.CharField('شعار کوتاه', max_length=90, blank=True)
    description = models.TextField('توضیحات')
    features = models.TextField('ویژگی‌ها', blank=True, help_text='هر ویژگی در یک خط')
    price = models.CharField('قیمت', max_length=60, blank=True, help_text='اگر خالی باشد نمایش داده نمی‌شود')
    image = models.ImageField('تصویر روی لپ‌تاپ', upload_to='products/', blank=True, help_text='بهترین اندازه: ۱۲۸۰×۸۰۰')
    color = models.CharField('رنگ صحنه', max_length=7, default='#8417ff', validators=[RegexValidator(r'^#[0-9a-fA-F]{6}$', 'رنگ را مثل #8417ff وارد کنید')])
    order = models.PositiveIntegerField('ترتیب', default=0)
    is_active = models.BooleanField('نمایش در سایت', default=True)

    class Meta:
        ordering = ['order', 'id']
        verbose_name = 'محصول'
        verbose_name_plural = 'محصولات'

    def __str__(self):
        return self.name

    def feature_list(self):
        return [line.strip() for line in self.features.splitlines() if line.strip()]


class Service(models.Model):
    title = models.CharField('نام خدمت', max_length=60)
    description = models.TextField('توضیح کوتاه', max_length=200)
    icon = models.CharField('نماد', max_length=4, default='✦', help_text='یک ایموجی یا نماد، مثل ✦')
    order = models.PositiveIntegerField('ترتیب', default=0)
    is_active = models.BooleanField('نمایش در سایت', default=True)

    class Meta:
        ordering = ['order', 'id']
        verbose_name = 'خدمت'
        verbose_name_plural = 'خدمات'

    def __str__(self):
        return self.title
