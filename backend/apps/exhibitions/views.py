from rest_framework import generics, filters
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q

from .models import Exhibition
from .serializers import (
    ExhibitionListSerializer, 
    ExhibitionDetailSerializer,
    ExhibitionCreateUpdateSerializer
)


class ExhibitionListView(generics.ListAPIView):
    """展会列表"""
    queryset = Exhibition.objects.all()
    serializer_class = ExhibitionListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'organizer']
    search_fields = ['name', 'code', 'location', 'venue']
    ordering_fields = ['start_date', 'created_at', 'name']
    ordering = ['-start_date']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get('status')
        if status:
            queryset = queryset.filter(status=status)
        return queryset.select_related('organizer')


class ExhibitionDetailView(generics.RetrieveAPIView):
    """展会详情"""
    queryset = Exhibition.objects.all()
    serializer_class = ExhibitionDetailSerializer
    lookup_field = 'pk'


class ExhibitionCreateView(generics.CreateAPIView):
    """创建展会"""
    queryset = Exhibition.objects.all()
    serializer_class = ExhibitionCreateUpdateSerializer


class ExhibitionUpdateView(generics.UpdateAPIView):
    """更新展会"""
    queryset = Exhibition.objects.all()
    serializer_class = ExhibitionCreateUpdateSerializer
    lookup_field = 'pk'


class ExhibitionDeleteView(generics.DestroyAPIView):
    """删除展会"""
    queryset = Exhibition.objects.all()
    lookup_field = 'pk'


class ExhibitionDashboardView(generics.ListAPIView):
    """展会仪表盘数据"""
    serializer_class = ExhibitionListSerializer
    
    def get_queryset(self):
        from django.utils import timezone
        today = timezone.now().date()
        
        # 获取进行中的展会
        return Exhibition.objects.filter(
            Q(status='ongoing') | 
            Q(status='registration', start_date__gte=today)
        ).order_by('start_date')[:5]
