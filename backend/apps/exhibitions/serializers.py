from rest_framework import serializers
from .models import Exhibition, ExhibitionPhase


class ExhibitionPhaseSerializer(serializers.ModelSerializer):
    """展会阶段序列化器"""
    
    class Meta:
        model = ExhibitionPhase
        fields = ['id', 'name', 'description', 'start_date', 'end_date', 'sort_order']


class ExhibitionListSerializer(serializers.ModelSerializer):
    """展会列表序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    progress_percentage = serializers.SerializerMethodField()
    organizer_name = serializers.CharField(source='organizer.username', read_only=True)
    
    class Meta:
        model = Exhibition
        fields = [
            'id', 'name', 'code', 'location', 'venue',
            'start_date', 'end_date', 'status', 'status_display',
            'progress_percentage', 'organizer_name',
            'max_booths', 'registered_booths', 'banner'
        ]
    
    def get_progress_percentage(self, obj):
        return obj.get_progress_percentage()


class ExhibitionDetailSerializer(serializers.ModelSerializer):
    """展会详情序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    phases = ExhibitionPhaseSerializer(many=True, read_only=True)
    progress_percentage = serializers.SerializerMethodField()
    organizer_name = serializers.CharField(source='organizer.username', read_only=True)
    
    class Meta:
        model = Exhibition
        fields = [
            'id', 'name', 'code', 'description', 'location', 'venue',
            'start_date', 'end_date', 'setup_start_date', 'setup_end_date',
            'teardown_date', 'status', 'status_display',
            'max_booths', 'registered_booths', 'progress_percentage',
            'organizer', 'organizer_name', 'phases',
            'banner', 'brochure', 'created_at', 'updated_at'
        ]
    
    def get_progress_percentage(self, obj):
        return obj.get_progress_percentage()


class ExhibitionCreateUpdateSerializer(serializers.ModelSerializer):
    """展会创建/更新序列化器"""
    
    class Meta:
        model = Exhibition
        fields = [
            'id', 'name', 'code', 'description', 'location', 'venue',
            'start_date', 'end_date', 'setup_start_date', 'setup_end_date',
            'teardown_date', 'status', 'max_booths', 'organizer',
            'banner', 'brochure'
        ]
