from django.contrib import admin
from .models import ConstructionTask, ConstructionMaterial, ConstructionSchedule


class ConstructionMaterialInline(admin.TabularInline):
    model = ConstructionMaterial
    extra = 0


class ConstructionScheduleInline(admin.TabularInline):
    model = ConstructionSchedule
    extra = 0
    readonly_fields = ['created_at']


@admin.register(ConstructionTask)
class ConstructionTaskAdmin(admin.ModelAdmin):
    list_display = [
        'task_name', 'exhibitor', 'task_type', 'status',
        'progress', 'planned_start', 'planned_end', 'constructor'
    ]
    list_filter = ['status', 'task_type', 'planned_start']
    search_fields = ['task_name', 'exhibitor__company_name']
    inlines = [ConstructionMaterialInline, ConstructionScheduleInline]


@admin.register(ConstructionMaterial)
class ConstructionMaterialAdmin(admin.ModelAdmin):
    list_display = ['task', 'name', 'quantity', 'unit', 'is_delivered']
    list_filter = ['is_delivered']


@admin.register(ConstructionSchedule)
class ConstructionScheduleAdmin(admin.ModelAdmin):
    list_display = ['task', 'date', 'progress', 'worker_count', 'reporter']
    list_filter = ['date']
    date_hierarchy = 'date'
