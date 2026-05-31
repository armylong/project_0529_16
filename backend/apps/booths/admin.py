from django.contrib import admin
from .models import Booth, BoothReservation, BoothLayout


@admin.register(Booth)
class BoothAdmin(admin.ModelAdmin):
    list_display = [
        'booth_number', 'exhibition', 'booth_type', 'area',
        'floor', 'status', 'exhibitor', 'base_price'
    ]
    list_filter = ['status', 'booth_type', 'floor', 'exhibition']
    search_fields = ['booth_number', 'area_number', 'description']
    list_editable = ['status', 'base_price']


@admin.register(BoothReservation)
class BoothReservationAdmin(admin.ModelAdmin):
    list_display = [
        'booth', 'exhibitor', 'status', 'reservation_date',
        'confirmed_date', 'final_price'
    ]
    list_filter = ['status', 'reservation_date']
    search_fields = ['exhibitor__company_name', 'booth__booth_number']
    date_hierarchy = 'reservation_date'


@admin.register(BoothLayout)
class BoothLayoutAdmin(admin.ModelAdmin):
    list_display = ['name', 'exhibition', 'floor', 'is_active', 'created_at']
    list_filter = ['floor', 'is_active', 'exhibition']
