from rest_framework import serializers
from .models import DocumentTemplate, Document, DocumentChecklist


class DocumentTemplateSerializer(serializers.ModelSerializer):
    """资料模板序列化器"""
    
    class Meta:
        model = DocumentTemplate
        fields = [
            'id', 'name', 'description', 'required',
            'file_template', 'allowed_extensions',
            'max_file_size', 'sort_order', 'is_active'
        ]


class DocumentListSerializer(serializers.ModelSerializer):
    """资料列表序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    exhibitor_name = serializers.CharField(source='exhibitor.company_name', read_only=True)
    template_name = serializers.CharField(source='template.name', read_only=True)
    reviewer_name = serializers.CharField(source='reviewer.username', read_only=True)
    
    class Meta:
        model = Document
        fields = [
            'id', 'title', 'exhibitor_name', 'template_name',
            'file_type', 'file_size', 'status', 'status_display',
            'submitted_at', 'reviewer_name', 'reviewed_at',
            'version', 'created_at'
        ]


class DocumentDetailSerializer(serializers.ModelSerializer):
    """资料详情序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    exhibitor_name = serializers.CharField(source='exhibitor.company_name', read_only=True)
    template_info = DocumentTemplateSerializer(source='template', read_only=True)
    reviewer_name = serializers.CharField(source='reviewer.username', read_only=True)
    
    class Meta:
        model = Document
        fields = [
            'id', 'exhibition', 'exhibitor', 'exhibitor_name',
            'template', 'template_info', 'title', 'description',
            'file', 'file_size', 'file_type', 'status', 'status_display',
            'submitted_at', 'reviewer', 'reviewer_name', 'reviewed_at',
            'review_comment', 'version', 'previous_version',
            'created_at', 'updated_at'
        ]


class DocumentCreateSerializer(serializers.ModelSerializer):
    """资料创建序列化器"""
    
    class Meta:
        model = Document
        fields = [
            'exhibition', 'exhibitor', 'template',
            'title', 'description', 'file'
        ]


class DocumentReviewSerializer(serializers.ModelSerializer):
    """资料审核序列化器"""
    
    class Meta:
        model = Document
        fields = ['status', 'review_comment']


class DocumentChecklistSerializer(serializers.ModelSerializer):
    """资料清单序列化器"""
    template_name = serializers.CharField(source='template.name', read_only=True)
    template_required = serializers.BooleanField(source='template.required', read_only=True)
    document_status = serializers.SerializerMethodField()
    
    class Meta:
        model = DocumentChecklist
        fields = [
            'id', 'template', 'template_name', 'template_required',
            'is_submitted', 'document_status', 'deadline',
            'reminder_sent', 'updated_at'
        ]
    
    def get_document_status(self, obj):
        if obj.submitted_document:
            return {
                'status': obj.submitted_document.status,
                'status_display': obj.submitted_document.get_status_display(),
                'submitted_at': obj.submitted_document.submitted_at,
                'version': obj.submitted_document.version
            }
        return None


class DocumentStatisticsSerializer(serializers.Serializer):
    """资料统计序列化器"""
    total_documents = serializers.IntegerField()
    draft_count = serializers.IntegerField()
    submitted_count = serializers.IntegerField()
    under_review_count = serializers.IntegerField()
    approved_count = serializers.IntegerField()
    rejected_count = serializers.IntegerField()
    approval_rate = serializers.FloatField()
