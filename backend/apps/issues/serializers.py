from rest_framework import serializers
from .models import Issue, IssueComment


class IssueCommentSerializer(serializers.ModelSerializer):
    """问题评论序列化器"""
    author_name = serializers.CharField(source='author.username', read_only=True)
    
    class Meta:
        model = IssueComment
        fields = ['id', 'content', 'is_internal', 'author_name', 'attachment', 'created_at']


class IssueListSerializer(serializers.ModelSerializer):
    """问题列表序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    issue_type_display = serializers.CharField(source='get_issue_type_display', read_only=True)
    reporter_name = serializers.CharField(source='reporter.username', read_only=True)
    assignee_name = serializers.CharField(source='assignee.username', read_only=True)
    exhibitor_name = serializers.CharField(source='exhibitor.company_name', read_only=True)
    
    class Meta:
        model = Issue
        fields = [
            'id', 'title', 'issue_type', 'issue_type_display',
            'priority', 'priority_display', 'status', 'status_display',
            'location', 'reporter_name', 'assignee_name', 'exhibitor_name',
            'created_at', 'updated_at'
        ]


class IssueDetailSerializer(serializers.ModelSerializer):
    """问题详情序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    issue_type_display = serializers.CharField(source='get_issue_type_display', read_only=True)
    reporter_name = serializers.CharField(source='reporter.username', read_only=True)
    assignee_name = serializers.CharField(source='assignee.username', read_only=True)
    resolved_by_name = serializers.CharField(source='resolved_by.username', read_only=True)
    exhibitor_name = serializers.CharField(source='exhibitor.company_name', read_only=True)
    comments = IssueCommentSerializer(many=True, read_only=True)
    response_time = serializers.SerializerMethodField()
    resolution_time = serializers.SerializerMethodField()
    
    class Meta:
        model = Issue
        fields = [
            'id', 'exhibition', 'exhibitor', 'exhibitor_name',
            'title', 'description', 'issue_type', 'issue_type_display',
            'priority', 'priority_display', 'status', 'status_display',
            'location', 'reporter', 'reporter_name', 'assignee', 'assignee_name',
            'assigned_at', 'resolution', 'resolved_at', 'resolved_by', 'resolved_by_name',
            'attachment', 'photo', 'comments', 'response_time', 'resolution_time',
            'created_at', 'updated_at'
        ]
    
    def get_response_time(self, obj):
        return obj.get_response_time()
    
    def get_resolution_time(self, obj):
        return obj.get_resolution_time()


class IssueCreateSerializer(serializers.ModelSerializer):
    """问题创建序列化器"""
    
    class Meta:
        model = Issue
        fields = [
            'exhibition', 'exhibitor', 'title', 'description',
            'issue_type', 'priority', 'location', 'attachment', 'photo'
        ]


class IssueAssignSerializer(serializers.ModelSerializer):
    """问题分配序列化器"""
    
    class Meta:
        model = Issue
        fields = ['assignee', 'assigned_at']


class IssueResolveSerializer(serializers.ModelSerializer):
    """问题解决序列化器"""
    
    class Meta:
        model = Issue
        fields = ['status', 'resolution', 'resolved_at', 'resolved_by']


class IssueStatisticsSerializer(serializers.Serializer):
    """问题统计序列化器"""
    total_issues = serializers.IntegerField()
    open_issues = serializers.IntegerField()
    resolved_issues = serializers.IntegerField()
    urgent_issues = serializers.IntegerField()
    high_priority_issues = serializers.IntegerField()
    avg_resolution_time = serializers.FloatField()
    by_type = serializers.DictField()
    by_status = serializers.DictField()
