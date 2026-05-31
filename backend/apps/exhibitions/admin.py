from django.contrib import admin
from .models import Exhibition, ExhibitionPhase


class ExhibitionPhaseInline(admin.TabularInline):
    model = ExhibitionPhase
    extra = 1


@admin.register(Exhibition)
class ExhibitionAdmin(admin.ModelAdmin):
    list_display = [
        'name', 'code', 'location', 'venue', 
        'start_date', 'end_date', 'status', 
        'registered_booths', 'max_booths', 'created_at'
    ]
    list_filter = ['status', 'start_date', 'created_at']
    search_fields = ['name', 'code', 'location', 'venue']
    date_hierarchy = 'start_date'
    inlines = [ExhibitionPhaseInline]


@admin.register(ExhibitionPhase)
class ExhibitionPhaseAdmin(admin.ModelAdmin):
    list_display = ['exhibition', 'name', 'start_date', 'end_date', 'sort_order']
    list_filter = ['exhibition']
    ordering = ['exhibition', 'sort_order']
