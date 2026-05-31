from rest_framework import generics, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.db.models import Q

from .models import ConstructionTask, ConstructionMaterial, ConstructionSchedule
from .serializers import (
    ConstructionTaskListSerializer, ConstructionTaskDetailSerializer,
    ConstructionTaskCreateUpdateSerializer, ConstructionTaskProgressSerializer,
    ConstructionTaskInspectionSerializer, ConstructionMaterialSerializer,
    ConstructionScheduleSerializer, ConstructionDashboardSerializer
)


class ConstructionTaskListView(generics.ListAPIView):
    """搭建任务列表"""
    queryset = ConstructionTask.objects.all()
    serializer_class = ConstructionTaskListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['exhibition', 'exhibitor', 'status', 'task_type', 'constructor']
    search_fields = ['task_name', 'exhibitor__company_name']
    ordering_fields = ['planned_start', 'created_at', 'progress']
    ordering = ['planned_start']
    
    def get_queryset(self):
        return super().get_queryset().select_related('exhibitor', 'constructor')


class ConstructionTaskDetailView(generics.RetrieveAPIView):
    """搭建任务详情"""
    queryset = ConstructionTask.objects.all()
    serializer_class = ConstructionTaskDetailSerializer
    lookup_field = 'pk'


class ConstructionTaskCreateView(generics.CreateAPIView):
    """创建搭建任务"""
    queryset = ConstructionTask.objects.all()
    serializer_class = ConstructionTaskCreateUpdateSerializer


class ConstructionTaskUpdateView(generics.UpdateAPIView):
    """更新搭建任务"""
    queryset = ConstructionTask.objects.all()
    serializer_class = ConstructionTaskCreateUpdateSerializer
    lookup_field = 'pk'


class ConstructionTaskProgressUpdateView(APIView):
    """更新搭建进度"""
    
    def post(self, request, pk):
        try:
            task = ConstructionTask.objects.get(pk=pk)
            serializer = ConstructionTaskProgressSerializer(task, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(ConstructionTaskDetailSerializer(task).data)
        except ConstructionTask.DoesNotExist:
            return Response({'error': '任务不存在'}, status=status.HTTP_404_NOT_FOUND)


class ConstructionTaskInspectionView(APIView):
    """验收搭建任务"""
    
    def post(self, request, pk):
        try:
            task = ConstructionTask.objects.get(pk=pk)
            data = request.data.copy()
            data['inspection_time'] = timezone.now()
            serializer = ConstructionTaskInspectionSerializer(task, data=data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(ConstructionTaskDetailSerializer(task).data)
        except ConstructionTask.DoesNotExist:
            return Response({'error': '任务不存在'}, status=status.HTTP_404_NOT_FOUND)


class ConstructionMaterialCreateView(generics.CreateAPIView):
    """创建搭建材料"""
    queryset = ConstructionMaterial.objects.all()
    serializer_class = ConstructionMaterialSerializer
    
    def perform_create(self, serializer):
        task_id = self.kwargs.get('task_id')
        task = ConstructionTask.objects.get(pk=task_id)
        serializer.save(task=task)


class ConstructionScheduleCreateView(generics.CreateAPIView):
    """创建进度记录"""
    queryset = ConstructionSchedule.objects.all()
    serializer_class = ConstructionScheduleSerializer
    
    def perform_create(self, serializer):
        task_id = self.kwargs.get('task_id')
        task = ConstructionTask.objects.get(pk=task_id)
        serializer.save(task=task, reporter=self.request.user)
        
        # 更新任务进度
        if 'progress' in self.request.data:
            task.progress = self.request.data['progress']
            task.save()


class ConstructionDashboardView(APIView):
    """搭建仪表盘"""
    
    def get(self, request):
        exhibition_id = request.query_params.get('exhibition')
        
        queryset = ConstructionTask.objects.all()
        if exhibition_id:
            queryset = queryset.filter(exhibition_id=exhibition_id)
        
        total = queryset.count()
        pending = queryset.filter(status='pending').count()
        in_progress = queryset.filter(status='in_progress').count()
        inspection = queryset.filter(status='inspection').count()
        completed = queryset.filter(status__in=['completed', 'accepted']).count()
        overdue = queryset.filter(
            Q(status__in=['pending', 'in_progress']),
            Q(planned_end__lt=timezone.now())
        ).count()
        
        completion_rate = (completed / total * 100) if total > 0 else 0
        
        data = {
            'total_tasks': total,
            'pending_tasks': pending,
            'in_progress_tasks': in_progress,
            'inspection_tasks': inspection,
            'completed_tasks': completed,
            'overdue_tasks': overdue,
            'completion_rate': round(completion_rate, 2),
        }
        
        serializer = ConstructionDashboardSerializer(data)
        return Response(serializer.data)


class MyConstructionTasksView(generics.ListAPIView):
    """我的搭建任务"""
    serializer_class = ConstructionTaskListSerializer
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'constructor':
            return ConstructionTask.objects.filter(constructor=user)
        elif user.role == 'exhibitor':
            from apps.exhibitors.models import Exhibitor
            exhibitor_ids = Exhibitor.objects.filter(user=user).values_list('id', flat=True)
            return ConstructionTask.objects.filter(exhibitor_id__in=exhibitor_ids)
        return ConstructionTask.objects.none()
