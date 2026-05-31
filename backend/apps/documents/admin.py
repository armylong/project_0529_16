from django.contrib import admin
from .models import DocumentTemplate, Document, DocumentChecklist


@admin.register(DocumentTemplate)
class DocumentTemplateAdmin(admin.ModelAdmin):
    list_display = ['name', 'required', 'max_file_size', 'is_active', 'sort_order']
    list_filter = ['required', 'is_active']
    search_fields = ['name']


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'exhibitor', 'template', 'file_type',
        'status', 'version', 'submitted_at', 'reviewed_at'
    ]
    list_filter = ['status', 'file_type', 'created_at']
    search_fields = ['title', 'exhibitor__company_name']
    date_hierarchy = 'created_at'


@admin.register(DocumentChecklist)
class DocumentChecklistAdmin(admin.ModelAdmin):
    list_display = ['exhibitor', 'template', 'is_submitted', 'deadline']
    list_filter = ['is_submitted']
