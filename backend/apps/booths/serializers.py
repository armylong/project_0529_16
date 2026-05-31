from rest_framework import serializers
from .models import Booth, BoothReservation, BoothLayout


class BoothLayoutSerializer(serializers.ModelSerializer):
    """展位布局图序列化器"""
    
    class Meta:
        model = BoothLayout
        fields = ['id', 'name', 'description', 'image', 'floor', 'is_active', 'created_at']


class BoothListSerializer(serializers.ModelSerializer):
    """展位列表序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    booth_type_display = serializers.CharField(source='get_booth_type_display', read_only=True)
    exhibition_name = serializers.CharField(source='exhibition.name', read_only=True)
    area = serializers.SerializerMethodField()
    exhibitor_name = serializers.CharField(source='exhibitor.company_name', read_only=True)
    
    class Meta:
        model = Booth
        fields = [
            'id', 'booth_number', 'booth_type', 'booth_type_display',
            'area', 'floor', 'area_number', 'status', 'status_display',
            'exhibition_name', 'exhibitor_name', 'base_price',
            'has_electricity', 'has_water', 'has_internet', 'has_aircon'
        ]
    
    def get_area(self, obj):
        return float(obj.area)


class BoothDetailSerializer(serializers.ModelSerializer):
    """展位详情序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    booth_type_display = serializers.CharField(source='get_booth_type_display', read_only=True)
    exhibition_name = serializers.CharField(source='exhibition.name', read_only=True)
    area = serializers.SerializerMethodField()
    layout_display = serializers.CharField(source='get_layout_display', read_only=True)
    exhibitor_info = serializers.SerializerMethodField()
    
    class Meta:
        model = Booth
        fields = [
            'id', 'exhibition', 'exhibition_name', 'booth_number',
            'booth_type', 'booth_type_display', 'length', 'width', 'height',
            'area', 'layout_display', 'floor', 'area_number',
            'position_x', 'position_y', 'status', 'status_display',
            'exhibitor', 'exhibitor_info', 'base_price',
            'has_electricity', 'has_water', 'has_internet', 'has_aircon',
            'description', 'facilities', 'layout_image'
        ]
    
    def get_area(self, obj):
        return float(obj.area)
    
    def get_exhibitor_info(self, obj):
        if obj.exhibitor:
            return {
                'id': obj.exhibitor.id,
                'company_name': obj.exhibitor.company_name,
                'contact_name': obj.exhibitor.contact_name,
                'contact_phone': obj.exhibitor.contact_phone
            }
        return None


class BoothCreateUpdateSerializer(serializers.ModelSerializer):
    """展位创建/更新序列化器"""
    
    class Meta:
        model = Booth
        fields = [
            'id', 'exhibition', 'booth_number', 'booth_type',
            'length', 'width', 'height', 'floor', 'area_number',
            'position_x', 'position_y', 'status', 'exhibitor',
            'base_price', 'has_electricity', 'has_water',
            'has_internet', 'has_aircon', 'description',
            'facilities', 'layout_image'
        ]


class BoothReservationSerializer(serializers.ModelSerializer):
    """展位预订序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    booth_number = serializers.CharField(source='booth.booth_number', read_only=True)
    exhibitor_name = serializers.CharField(source='exhibitor.company_name', read_only=True)
    
    class Meta:
        model = BoothReservation
        fields = [
            'id', 'booth', 'booth_number', 'exhibitor', 'exhibitor_name',
            'status', 'status_display', 'reservation_date', 'confirmed_date',
            'special_requests', 'agreed_price', 'discount_amount', 'final_price'
        ]


class BoothReservationCreateSerializer(serializers.ModelSerializer):
    """展位预订创建序列化器"""
    
    class Meta:
        model = BoothReservation
        fields = ['booth', 'exhibitor', 'special_requests', 'agreed_price', 'discount_amount']
    
    def create(self, validated_data):
        # 计算最终价格
        agreed_price = validated_data.get('agreed_price', 0)
        discount_amount = validated_data.get('discount_amount', 0)
        validated_data['final_price'] = agreed_price - discount_amount
        
        reservation = super().create(validated_data)
        
        # 更新展位状态
        booth = reservation.booth
        booth.status = 'reserved'
        booth.exhibitor = reservation.exhibitor
        booth.save()
        
        return reservation


class BoothStatisticsSerializer(serializers.Serializer):
    """展位统计序列化器"""
    total_booths = serializers.IntegerField()
    available_booths = serializers.IntegerField()
    reserved_booths = serializers.IntegerField()
    occupied_booths = serializers.IntegerField()
    maintenance_booths = serializers.IntegerField()
    occupancy_rate = serializers.FloatField()
    total_value = serializers.DecimalField(max_digits=15, decimal_places=2)
