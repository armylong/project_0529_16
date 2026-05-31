from rest_framework import generics, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.db.models import Count, Avg, Q
from datetime import timedelta

from .models import Issue, IssueComment
from .serializers import (
    IssueListSerializer, IssueDetailSerializer,
    IssueCreateSerializer, IssueAssignSerializer,
    IssueResolveSerializer, IssueCommentSerializer,
    IssueStatisticsSerializer
)


class IssueListView(generics.ListAPIView):
    """问题列表"""
    queryset = Issue.objects.all()
    serializer_class = IssueListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['exhibition', 'exhibitor', 'status', 'priority', 'issue_type', 'assignee']
    search_fields = ['title', 'description', 'location']
    ordering_fields = ['created_at', 'priority', 'updated_at']
    ordering = ['-created_at']
    
    def get_queryset(self):
        return super().get_queryset().select_related('reporter', 'assignee', 'exhibitor')


class IssueDetailView(generics.RetrieveAPIView):
    """问题详情"""
    queryset = Issue.objects.all()
    serializer_class = IssueDetailSerializer
    lookup_field = 'pk'


class IssueCreateView(generics.CreateAPIView):
    """创建问题"""
    queryset = Issue.objects.all()
    serializer_class = IssueCreateSerializer
    
    def perform_create(self, serializer):
        serializer.save(reporter=self.request.user)


class IssueUpdateView(generics.UpdateAPIView):
    """更新问题"""
    queryset = Issue.objects.all()
    serializer_class = IssueCreateSerializer
    lookup_field = 'pk'


class IssueAssignView(APIView):
    """分配问题"""
    
    def post(self, request, pk):
        try:
            issue = Issue.objects.get(pk=pk)
            data = request.data.copy()
            data['assigned_at'] = timezone.now()
            serializer = IssueAssignSerializer(issue, data=data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            
            # 更新状态
            issue.status = 'assigned'
            issue.save()
            
            return Response(IssueDetailSerializer(issue).data)
        except Issue.DoesNotExist:
            return Response({'error': '问题不存在'}, status=status.HTTP_404_NOT_FOUND)


class IssueProcessView(APIView):
    """开始处理问题"""
    
    def post(self, request, pk):
        try:
            issue = Issue.objects.get(pk=pk)
            issue.status = 'processing'
            issue.save()
            return Response(IssueDetailSerializer(issue).data)
        except Issue.DoesNotExist:
            return Response({'error': '问题不存在'}, status=status.HTTP_404_NOT_FOUND)


class IssueResolveView(APIView):
    """解决问题"""
    
    def post(self, request, pk):
        try:
            issue = Issue.objects.get(pk=pk)
            data = request.data.copy()
            data['resolved_at'] = timezone.now()
            data['resolved_by'] = request.user.id
            data['status'] = 'resolved'
            serializer = IssueResolveSerializer(issue, data=data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(IssueDetailSerializer(issue).data)
        except Issue.DoesNotExist:
            return Response({'error': '问题不存在'}, status=status.HTTP_404_NOT_FOUND)


class IssueCloseView(APIView):
    """关闭问题"""
    
    def post(self, request, pk):
        try:
            issue = Issue.objects.get(pk=pk)
            issue.status = 'closed'
            issue.save()
            return Response(IssueDetailSerializer(issue).data)
        except Issue.DoesNotExist:
            return Response({'error': '问题不存在'}, status=status.HTTP_404_NOT_FOUND)


class IssueReopenView(APIView):
    """重新打开问题"""
    
    def post(self, request, pk):
        try:
            issue = Issue.objects.get(pk=pk)
            issue.status = 'reopened'
            issue.save()
            return Response(IssueDetailSerializer(issue).data)
        except Issue.DoesNotExist:
            return Response({'error': '问题不存在'}, status=status.HTTP_404_NOT_FOUND)


class IssueCommentCreateView(generics.CreateAPIView):
    """创建问题评论"""
    queryset = IssueComment.objects.all()
    serializer_class = IssueCommentSerializer
    
    def perform_create(self, serializer):
        issue_id = self.kwargs.get('issue_id')
        issue = Issue.objects.get(pk=issue_id)
        serializer.save(issue=issue, author=self.request.user)


class IssueStatisticsView(APIView):
    """问题统计"""
    
    def get(self, request):
        exhibition_id = request.query_params.get('exhibition')
        
        queryset = Issue.objects.all()
        if exhibition_id:
            queryset = queryset.filter(exhibition_id=exhibition_id)
        
        total = queryset.count()
        open_count = queryset.filter(status__in=['reported', 'confirmed', 'assigned', 'processing']).count()
        resolved = queryset.filter(status__in=['resolved', 'closed']).count()
        urgent = queryset.filter(priority='urgent', status__in=['reported', 'confirmed', 'assigned', 'processing']).count()
        high_priority = queryset.filter(priority='high', status__in=['reported', 'confirmed', 'assigned', 'processing']).count()
        
        # 按类型统计
        by_type = dict(queryset.values('issue_type').annotate(count=Count('id')).values_list('issue_type', 'count'))
        
        # 按状态统计
        by_status = dict(queryset.values('status').annotate(count=Count('id')).values_list('status', 'count'))
        
        # 计算平均解决时间(分钟)
        resolved_issues = queryset.filter(resolved_at__isnull=False)
        avg_time = None
        if resolved_issues.exists():
            total_minutes = sum(
                (issue.resolved_at - issue.created_at).total_seconds() / 60
                for issue in resolved_issues
            )
            avg_time = round(total_minutes / resolved_issues.count(), 2)
        
        data = {
            'total_issues': total,
            'open_issues': open_count,
            'resolved_issues': resolved,
            'urgent_issues': urgent,
            'high_priority_issues': high_priority,
            'avg_resolution_time': avg_time or 0,
            'by_type': by_type,
            'by_status': by_status,
        }
        
        serializer = IssueStatisticsSerializer(data)
        return Response(serializer.data)


class MyIssuesView(generics.ListAPIView):
    """我的问题"""
    serializer_class = IssueListSerializer
    
    def get_queryset(self):
        user = self.request.user
        return Issue.objects.filter(
            Q(reporter=user) | Q(assignee=user)
        ).select_related('reporter', 'assignee', 'exhibitor')
