from rest_framework import serializers
from .models import ServiceCategory, ServiceApplication, ServiceFeedback


class ServiceCategorySerializer(serializers.ModelSerializer):
    """服务类别序列化器"""
    
    class Meta:
        model = ServiceCategory
        fields = ['id', 'name', 'code', 'description', 'icon', 'base_price', 'is_active', 'sort_order']


class ServiceFeedbackSerializer(serializers.ModelSerializer):
    """服务反馈序列化器"""
    
    class Meta:
        model = ServiceFeedback
        fields = ['id', 'rating', 'comment', 'attachment', 'created_at']


class ServiceApplicationListSerializer(serializers.ModelSerializer):
    """服务申请列表序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    exhibitor_name = serializers.CharField(source='exhibitor.company_name', read_only=True)
    exhibition_name = serializers.CharField(source='exhibition.name', read_only=True)
    
    class Meta:
        model = ServiceApplication
        fields = [
            'id', 'title', 'category', 'category_name', 'exhibitor_name',
            'exhibition_name', 'quantity', 'unit_price', 'total_price',
            'status', 'status_display', 'processing_date', 'created_at'
        ]


class ServiceApplicationDetailSerializer(serializers.ModelSerializer):
    """服务申请详情序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    category_info = ServiceCategorySerializer(source='category', read_only=True)
    exhibitor_name = serializers.CharField(source='exhibitor.company_name', read_only=True)
    feedbacks = ServiceFeedbackSerializer(many=True, read_only=True)
    
    class Meta:
        model = ServiceApplication
        fields = [
            'id', 'exhibition', 'exhibitor', 'exhibitor_name', 'category',
            'category_info', 'title', 'description', 'quantity',
            'unit_price', 'total_price', 'status', 'status_display',
            'processing_date', 'completion_date', 'handler',
            'handler_comment', 'handler_attachment', 'feedbacks',
            'created_at', 'updated_at'
        ]


class ServiceApplicationCreateSerializer(serializers.ModelSerializer):
    """服务申请创建序列化器"""
    
    class Meta:
        model = ServiceApplication
        fields = [
            'exhibition', 'exhibitor', 'category', 'title',
            'description', 'quantity'
        ]


class ServiceApplicationAuditSerializer(serializers.ModelSerializer):
    """服务申请审核序列化器"""
    
    class Meta:
        model = ServiceApplication
        fields = ['status', 'handler', 'handler_comment', 'processing_date', 'completion_date']
