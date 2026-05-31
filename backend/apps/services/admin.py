from django.contrib import admin
from .models import ServiceCategory, ServiceApplication, ServiceFeedback


@admin.register(ServiceCategory)
class ServiceCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'base_price', 'is_active', 'sort_order']
    list_filter = ['is_active']
    search_fields = ['name', 'code']


@admin.register(ServiceApplication)
class ServiceApplicationAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'category', 'exhibitor', 'quantity',
        'total_price', 'status', 'created_at'
    ]
    list_filter = ['status', 'category', 'created_at']
    search_fields = ['title', 'exhibitor__company_name']
    date_hierarchy = 'created_at'


@admin.register(ServiceFeedback)
class ServiceFeedbackAdmin(admin.ModelAdmin):
    list_display = ['application', 'rating', 'created_at']
    list_filter = ['rating']
