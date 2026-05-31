from rest_framework import generics, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone

from .models import Exhibitor, ExhibitorNote
from .serializers import (
    ExhibitorListSerializer, ExhibitorDetailSerializer,
    ExhibitorCreateUpdateSerializer, ExhibitorAuditSerializer,
    ExhibitorDashboardSerializer, ExhibitorNoteSerializer
)


class ExhibitorListView(generics.ListAPIView):
    """展商列表"""
    queryset = Exhibitor.objects.all()
    serializer_class = ExhibitorListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['exhibition', 'status', 'company_type']
    search_fields = ['company_name', 'contact_name', 'contact_phone', 'booth_number']
    ordering_fields = ['created_at', 'company_name', 'booth_area']
    ordering = ['-created_at']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        
        # 展商只能看到自己的信息
        if user.role == 'exhibitor':
            queryset = queryset.filter(user=user)
        
        return queryset.select_related('exhibition', 'user')


class ExhibitorDetailView(generics.RetrieveAPIView):
    """展商详情"""
    queryset = Exhibitor.objects.all()
    serializer_class = ExhibitorDetailSerializer
    lookup_field = 'pk'


class ExhibitorCreateView(generics.CreateAPIView):
    """创建展商"""
    queryset = Exhibitor.objects.all()
    serializer_class = ExhibitorCreateUpdateSerializer


class ExhibitorUpdateView(generics.UpdateAPIView):
    """更新展商"""
    queryset = Exhibitor.objects.all()
    serializer_class = ExhibitorCreateUpdateSerializer
    lookup_field = 'pk'


class ExhibitorDeleteView(generics.DestroyAPIView):
    """删除展商"""
    queryset = Exhibitor.objects.all()
    lookup_field = 'pk'


class ExhibitorAuditView(APIView):
    """审核展商"""
    
    def post(self, request, pk):
        exhibitor = Exhibitor.objects.get(pk=pk)
        serializer = ExhibitorAuditSerializer(exhibitor, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        
        exhibitor.status = serializer.validated_data.get('status')
        exhibitor.audit_comment = serializer.validated_data.get('audit_comment', '')
        exhibitor.auditor = request.user
        exhibitor.audit_time = timezone.now()
        exhibitor.save()
        
        # 更新展会的已报名展位数量
        if exhibitor.status == 'approved':
            exhibition = exhibitor.exhibition
            exhibition.registered_booths += 1
            exhibition.save()
        
        return Response(ExhibitorDetailSerializer(exhibitor).data)


class ExhibitorDashboardView(APIView):
    """展商仪表盘"""
    
    def get(self, request):
        user = request.user
        
        if user.role == 'exhibitor':
            # 获取当前展商的展会
            exhibitors = Exhibitor.objects.filter(user=user)
        else:
            # 组织者获取所有相关展商
            exhibitors = Exhibitor.objects.filter(
                exhibition__organizer=user
            )[:10]
        
        serializer = ExhibitorDashboardSerializer(exhibitors, many=True)
        
        # 统计数据
        stats = {
            'total_exhibitors': Exhibitor.objects.filter(user=user).count() if user.role == 'exhibitor' else Exhibitor.objects.filter(exhibition__organizer=user).count(),
            'pending_approval': exhibitors.filter(status='pending').count(),
            'approved': exhibitors.filter(status='approved').count(),
            'rejected': exhibitors.filter(status='rejected').count(),
        }
        
        return Response({
            'exhibitors': serializer.data,
            'statistics': stats
        })


class ExhibitorNoteCreateView(generics.CreateAPIView):
    """创建展商备注"""
    queryset = ExhibitorNote.objects.all()
    serializer_class = ExhibitorNoteSerializer
    
    def perform_create(self, serializer):
        exhibitor_id = self.kwargs.get('exhibitor_id')
        exhibitor = Exhibitor.objects.get(pk=exhibitor_id)
        serializer.save(exhibitor=exhibitor, author=self.request.user)
