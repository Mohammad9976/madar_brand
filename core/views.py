from django.contrib import messages
from django.shortcuts import render, redirect
from django.views.decorators.http import require_POST
from .models import Lead, Product, Service


def home(request):
    return render(request, 'core/home.html', {
        'products': Product.objects.filter(is_active=True),
        'services': Service.objects.filter(is_active=True),
    })


@require_POST
def contact(request):
    name = request.POST.get('name', '').strip()
    phone = request.POST.get('phone', '').strip()
    service = request.POST.get('service', '').strip()
    message = request.POST.get('message', '').strip()
    if not name or not phone:
        messages.error(request, 'نام و راه ارتباطی را وارد کنید.')
    else:
        Lead.objects.create(name=name, phone=phone, service=service, message=message)
        messages.success(request, 'درخواستت ثبت شد؛ به‌زودی باهات تماس می‌گیریم.')
    return redirect('home')
