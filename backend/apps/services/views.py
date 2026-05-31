from rest_framework import generics, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from django.db import models

from .models import ServiceCategory, ServiceApplication, ServiceFeedback
from .serializers import (
    ServiceCategorySerializer, ServiceApplicationListSerializer,
    ServiceApplicationDetailSerializer, ServiceApplicationCreateSerializer,
    ServiceApplicationAuditSerializer, ServiceFeedbackSerializer
)


class ServiceCategoryListView(generics.ListAPIView):
    """服务类别列表"""
    queryset = ServiceCategory.objects.filter(is_active=True)
    serializer_class = ServiceCategorySerializer


class ServiceCategoryCreateView(generics.CreateAPIView):
    """创建服务类别"""
    queryset = ServiceCategory.objects.all()
    serializer_class = ServiceCategorySerializer


class ServiceApplicationListView(generics.ListAPIView):
    """服务申请列表"""
    queryset = ServiceApplication.objects.all()
    serializer_class = ServiceApplicationListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['exhibition', 'exhibitor', 'category', 'status']
    search_fields = ['title', 'description']
    ordering = ['-created_at']
    
    def get_queryset(self):
        return super().get_queryset().select_related('exhibition', 'exhibitor', 'category')


class ServiceApplicationDetailView(generics.RetrieveAPIView):
    """服务申请详情"""
    queryset = ServiceApplication.objects.all()
    serializer_class = ServiceApplicationDetailSerializer
    lookup_field = 'pk'


class ServiceApplicationCreateView(generics.CreateAPIView):
    """创建服务申请"""
    queryset = ServiceApplication.objects.all()
    serializer_class = ServiceApplicationCreateSerializer


class ServiceApplicationUpdateView(generics.UpdateAPIView):
    """更新服务申请"""
    queryset = ServiceApplication.objects.all()
    serializer_class = ServiceApplicationCreateSerializer
    lookup_field = 'pk'


class ServiceApplicationAuditView(APIView):
    """审核服务申请"""
    
    def post(self, request, pk):
        try:
            application = ServiceApplication.objects.get(pk=pk)
            serializer = ServiceApplicationAuditSerializer(application, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(ServiceApplicationDetailSerializer(application).data)
        except ServiceApplication.DoesNotExist:
            return Response({'error': '申请不存在'}, status=status.HTTP_404_NOT_FOUND)


class ServiceFeedbackCreateView(generics.CreateAPIView):
    """创建服务反馈"""
    queryset = ServiceFeedback.objects.all()
    serializer_class = ServiceFeedbackSerializer
    
    def perform_create(self, serializer):
        application_id = self.kwargs.get('application_id')
        application = ServiceApplication.objects.get(pk=application_id)
        serializer.save(application=application)


class ServiceApplicationStatisticsView(APIView):
    """服务申请统计"""
    
    def get(self, request):
        exhibition_id = request.query_params.get('exhibition')
        
        queryset = ServiceApplication.objects.all()
        if exhibition_id:
            queryset = queryset.filter(exhibition_id=exhibition_id)
        
        stats = {
            'total': queryset.count(),
            'pending': queryset.filter(status='pending').count(),
            'approved': queryset.filter(status='approved').count(),
            'processing': queryset.filter(status='processing').count(),
            'completed': queryset.filter(status='completed').count(),
            'rejected': queryset.filter(status='rejected').count(),
            'total_amount': float(queryset.filter(status__in=['approved', 'processing', 'completed']).aggregate(
                total=models.Sum('total_price')
            )['total'] or 0),
        }
        
        return Response(stats)
