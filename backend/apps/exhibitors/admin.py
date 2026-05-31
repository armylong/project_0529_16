from django.contrib import admin
from .models import Exhibitor, ExhibitorNote


class ExhibitorNoteInline(admin.TabularInline):
    model = ExhibitorNote
    extra = 0
    readonly_fields = ['created_at']


@admin.register(Exhibitor)
class ExhibitorAdmin(admin.ModelAdmin):
    list_display = [
        'company_name', 'exhibition', 'contact_name', 
        'booth_number', 'booth_area', 'status', 'created_at'
    ]
    list_filter = ['status', 'company_type', 'exhibition', 'created_at']
    search_fields = ['company_name', 'contact_name', 'contact_phone', 'booth_number']
    inlines = [ExhibitorNoteInline]


@admin.register(ExhibitorNote)
class ExhibitorNoteAdmin(admin.ModelAdmin):
    list_display = ['exhibitor', 'author', 'is_important', 'created_at']
    list_filter = ['is_important', 'created_at']
