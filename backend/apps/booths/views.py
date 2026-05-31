from rest_framework import generics, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Count, Sum, Q
from django.utils import timezone

from .models import Booth, BoothReservation, BoothLayout
from .serializers import (
    BoothListSerializer, BoothDetailSerializer,
    BoothCreateUpdateSerializer, BoothReservationSerializer,
    BoothReservationCreateSerializer, BoothLayoutSerializer,
    BoothStatisticsSerializer
)


class BoothListView(generics.ListAPIView):
    """展位列表"""
    queryset = Booth.objects.all()
    serializer_class = BoothListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['exhibition', 'status', 'booth_type', 'floor']
    search_fields = ['booth_number', 'area_number', 'description']
    ordering_fields = ['booth_number', 'base_price', 'floor']
    ordering = ['floor', 'booth_number']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset.select_related('exhibition', 'exhibitor')


class BoothDetailView(generics.RetrieveAPIView):
    """展位详情"""
    queryset = Booth.objects.all()
    serializer_class = BoothDetailSerializer
    lookup_field = 'pk'


class BoothCreateView(generics.CreateAPIView):
    """创建展位"""
    queryset = Booth.objects.all()
    serializer_class = BoothCreateUpdateSerializer


class BoothUpdateView(generics.UpdateAPIView):
    """更新展位"""
    queryset = Booth.objects.all()
    serializer_class = BoothCreateUpdateSerializer
    lookup_field = 'pk'


class BoothDeleteView(generics.DestroyAPIView):
    """删除展位"""
    queryset = Booth.objects.all()
    lookup_field = 'pk'


class BoothReservationListView(generics.ListAPIView):
    """展位预订列表"""
    queryset = BoothReservation.objects.all()
    serializer_class = BoothReservationSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['booth', 'exhibitor', 'status']
    search_fields = ['exhibitor__company_name', 'booth__booth_number']
    ordering = ['-reservation_date']
    
    def get_queryset(self):
        return super().get_queryset().select_related('booth', 'exhibitor')


class BoothReservationCreateView(generics.CreateAPIView):
    """创建展位预订"""
    queryset = BoothReservation.objects.all()
    serializer_class = BoothReservationCreateSerializer


class BoothReservationUpdateView(generics.UpdateAPIView):
    """更新展位预订"""
    queryset = BoothReservation.objects.all()
    serializer_class = BoothReservationSerializer
    lookup_field = 'pk'


class BoothReservationConfirmView(APIView):
    """确认展位预订"""
    
    def post(self, request, pk):
        try:
            reservation = BoothReservation.objects.get(pk=pk)
            reservation.status = 'confirmed'
            reservation.confirmed_date = timezone.now()
            reservation.save()
            
            # 更新展位状态为已占用
            booth = reservation.booth
            booth.status = 'occupied'
            booth.save()
            
            return Response(BoothReservationSerializer(reservation).data)
        except BoothReservation.DoesNotExist:
            return Response({'error': '预订不存在'}, status=status.HTTP_404_NOT_FOUND)


class BoothLayoutListView(generics.ListAPIView):
    """展位布局图列表"""
    queryset = BoothLayout.objects.filter(is_active=True)
    serializer_class = BoothLayoutSerializer
    filterset_fields = ['exhibition', 'floor']


class BoothLayoutCreateView(generics.CreateAPIView):
    """创建展位布局图"""
    queryset = BoothLayout.objects.all()
    serializer_class = BoothLayoutSerializer


class BoothStatisticsView(APIView):
    """展位统计"""
    
    def get(self, request):
        exhibition_id = request.query_params.get('exhibition')
        
        queryset = Booth.objects.all()
        if exhibition_id:
            queryset = queryset.filter(exhibition_id=exhibition_id)
        
        total = queryset.count()
        available = queryset.filter(status='available').count()
        reserved = queryset.filter(status='reserved').count()
        occupied = queryset.filter(status='occupied').count()
        maintenance = queryset.filter(status='maintenance').count()
        
        # 计算占用率
        occupied_count = reserved + occupied
        occupancy_rate = (occupied_count / total * 100) if total > 0 else 0
        
        # 计算总价值
        total_value = queryset.filter(
            Q(status='occupied') | Q(status='reserved')
        ).aggregate(total=Sum('base_price'))['total'] or 0
        
        data = {
            'total_booths': total,
            'available_booths': available,
            'reserved_booths': reserved,
            'occupied_booths': occupied,
            'maintenance_booths': maintenance,
            'occupancy_rate': round(occupancy_rate, 2),
            'total_value': total_value
        }
        
        serializer = BoothStatisticsSerializer(data)
        return Response(serializer.data)


class ExhibitionBoothMapView(APIView):
    """展会展位地图数据"""
    
    def get(self, request, exhibition_id):
        booths = Booth.objects.filter(exhibition_id=exhibition_id).select_related('exhibitor')
        
        # 按楼层分组
        floors = {}
        for booth in booths:
            floor = booth.floor
            if floor not in floors:
                floors[floor] = []
            
            floors[floor].append({
                'id': booth.id,
                'booth_number': booth.booth_number,
                'type': booth.booth_type,
                'status': booth.status,
                'area': float(booth.area),
                'position_x': float(booth.position_x) if booth.position_x else None,
                'position_y': float(booth.position_y) if booth.position_y else None,
                'exhibitor_name': booth.exhibitor.company_name if booth.exhibitor else None,
                'price': float(booth.base_price)
            })
        
        # 获取布局图
        layouts = BoothLayout.objects.filter(exhibition_id=exhibition_id, is_active=True)
        layout_data = BoothLayoutSerializer(layouts, many=True).data
        
        return Response({
            'floors': floors,
            'layouts': layout_data
        })
