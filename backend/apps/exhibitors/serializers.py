from rest_framework import serializers
from .models import Exhibitor, ExhibitorNote
from apps.users.serializers import UserSerializer


class ExhibitorNoteSerializer(serializers.ModelSerializer):
    """展商备注序列化器"""
    author_name = serializers.CharField(source='author.username', read_only=True)
    
    class Meta:
        model = ExhibitorNote
        fields = ['id', 'content', 'is_important', 'author_name', 'created_at']


class ExhibitorListSerializer(serializers.ModelSerializer):
    """展商列表序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    company_type_display = serializers.CharField(source='get_company_type_display', read_only=True)
    exhibition_name = serializers.CharField(source='exhibition.name', read_only=True)
    progress_status = serializers.SerializerMethodField()
    
    class Meta:
        model = Exhibitor
        fields = [
            'id', 'company_name', 'company_type', 'company_type_display',
            'contact_name', 'contact_phone', 'booth_number', 'booth_area',
            'status', 'status_display', 'exhibition_name',
            'progress_status', 'created_at'
        ]
    
    def get_progress_status(self, obj):
        return obj.get_progress_status()


class ExhibitorDetailSerializer(serializers.ModelSerializer):
    """展商详情序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    company_type_display = serializers.CharField(source='get_company_type_display', read_only=True)
    exhibition_name = serializers.CharField(source='exhibition.name', read_only=True)
    user_info = UserSerializer(source='user', read_only=True)
    notes = ExhibitorNoteSerializer(many=True, read_only=True)
    progress_status = serializers.SerializerMethodField()
    auditor_name = serializers.CharField(source='auditor.username', read_only=True)
    
    class Meta:
        model = Exhibitor
        fields = [
            'id', 'exhibition', 'exhibition_name', 'user', 'user_info',
            'company_name', 'company_type', 'company_type_display',
            'business_license', 'tax_number',
            'contact_name', 'contact_phone', 'contact_email',
            'company_address', 'company_website',
            'booth_number', 'booth_area',
            'status', 'status_display',
            'company_introduction', 'products_description', 'logo',
            'auditor', 'auditor_name', 'audit_time', 'audit_comment',
            'notes', 'progress_status',
            'created_at', 'updated_at'
        ]
    
    def get_progress_status(self, obj):
        return obj.get_progress_status()


class ExhibitorCreateUpdateSerializer(serializers.ModelSerializer):
    """展商创建/更新序列化器"""
    
    class Meta:
        model = Exhibitor
        fields = [
            'id', 'exhibition', 'user', 'company_name', 'company_type',
            'business_license', 'tax_number',
            'contact_name', 'contact_phone', 'contact_email',
            'company_address', 'company_website',
            'booth_number', 'booth_area',
            'company_introduction', 'products_description', 'logo'
        ]


class ExhibitorAuditSerializer(serializers.ModelSerializer):
    """展商审核序列化器"""
    
    class Meta:
        model = Exhibitor
        fields = ['status', 'audit_comment']


class ExhibitorDashboardSerializer(serializers.ModelSerializer):
    """展商仪表盘序列化器"""
    exhibition_name = serializers.CharField(source='exhibition.name', read_only=True)
    exhibition_start_date = serializers.DateField(source='exhibition.start_date', read_only=True)
    exhibition_end_date = serializers.DateField(source='exhibition.end_date', read_only=True)
    exhibition_status = serializers.CharField(source='exhibition.status', read_only=True)
    progress_status = serializers.SerializerMethodField()
    
    class Meta:
        model = Exhibitor
        fields = [
            'id', 'company_name', 'booth_number', 'booth_area',
            'exhibition_name', 'exhibition_start_date', 
            'exhibition_end_date', 'exhibition_status',
            'status', 'progress_status'
        ]
    
    def get_progress_status(self, obj):
        return obj.get_progress_status()
