from django.db import models
from apps.exhibitions.models import Exhibition
from apps.exhibitors.models import Exhibitor


class Booth(models.Model):
    """展位模型"""
    STATUS_CHOICES = [
        ('available', '可预订'),
        ('reserved', '已预留'),
        ('occupied', '已占用'),
        ('maintenance', '维护中'),
        ('disabled', '不可用'),
    ]
    
    TYPE_CHOICES = [
        ('standard', '标准展位'),
        ('premium', '高级展位'),
        ('corner', '转角展位'),
        ('island', '岛式展位'),
        ('outdoor', '户外展位'),
    ]
    
    exhibition = models.ForeignKey(
        Exhibition, on_delete=models.CASCADE,
        related_name='booths',
        verbose_name='所属展会'
    )
    booth_number = models.CharField('展位号', max_length=50)
    booth_type = models.CharField('展位类型', max_length=20, choices=TYPE_CHOICES, default='standard')
    
    # 尺寸
    length = models.DecimalField('长度(m)', max_digits=5, decimal_places=2, default=3)
    width = models.DecimalField('宽度(m)', max_digits=5, decimal_places=2, default=3)
    height = models.DecimalField('高度(m)', max_digits=5, decimal_places=2, default=2.5)
    
    # 位置和楼层
    floor = models.IntegerField('楼层', default=1)
    area_number = models.CharField('区域编号', max_length=50, blank=True)
    position_x = models.DecimalField('X坐标', max_digits=8, decimal_places=2, null=True, blank=True)
    position_y = models.DecimalField('Y坐标', max_digits=8, decimal_places=2, null=True, blank=True)
    
    # 状态和关联
    status = models.CharField('状态', max_length=20, choices=STATUS_CHOICES, default='available')
    exhibitor = models.OneToOneField(
        Exhibitor, on_delete=models.SET_NULL,
        related_name='assigned_booth',
        verbose_name='分配展商',
        null=True, blank=True
    )
    
    # 价格和设施
    base_price = models.DecimalField('基础价格', max_digits=12, decimal_places=2, default=0)
    has_electricity = models.BooleanField('供电', default=True)
    has_water = models.BooleanField('供水', default=False)
    has_internet = models.BooleanField('网络', default=True)
    has_aircon = models.BooleanField('空调', default=False)
    
    # 描述
    description = models.TextField('描述', blank=True)
    facilities = models.TextField('设施说明', blank=True)
    layout_image = models.ImageField('布局图', upload_to='booth_layouts/', blank=True, null=True)
    
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)
    
    class Meta:
        verbose_name = '展位'
        verbose_name_plural = '展位'
        db_table = 'booths'
        unique_together = ['exhibition', 'booth_number']
        ordering = ['floor', 'area_number', 'booth_number']
    
    def __str__(self):
        return f"{self.exhibition.name} - {self.booth_number}"
    
    @property
    def area(self):
        """计算面积"""
        return self.length * self.width
    
    def get_layout_display(self):
        """获取布局显示"""
        return f"{self.length}m × {self.width}m × {self.height}m"


class BoothReservation(models.Model):
    """展位预订记录"""
    STATUS_CHOICES = [
        ('pending', '待确认'),
        ('confirmed', '已确认'),
        ('cancelled', '已取消'),
        ('completed', '已完成'),
    ]
    
    booth = models.ForeignKey(
        Booth, on_delete=models.CASCADE,
        related_name='reservations',
        verbose_name='展位'
    )
    exhibitor = models.ForeignKey(
        Exhibitor, on_delete=models.CASCADE,
        related_name='booth_reservations',
        verbose_name='展商'
    )
    
    status = models.CharField('状态', max_length=20, choices=STATUS_CHOICES, default='pending')
    reservation_date = models.DateTimeField('预订时间', auto_now_add=True)
    confirmed_date = models.DateTimeField('确认时间', null=True, blank=True)
    special_requests = models.TextField('特殊要求', blank=True)
    
    # 价格信息
    agreed_price = models.DecimalField('约定价格', max_digits=12, decimal_places=2)
    discount_amount = models.DecimalField('折扣金额', max_digits=12, decimal_places=2, default=0)
    final_price = models.DecimalField('最终价格', max_digits=12, decimal_places=2)
    
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)
    
    class Meta:
        verbose_name = '展位预订'
        verbose_name_plural = '展位预订'
        db_table = 'booth_reservations'
        ordering = ['-reservation_date']
    
    def __str__(self):
        return f"{self.exhibitor.company_name} - {self.booth.booth_number}"
    
    def save(self, *args, **kwargs):
        if not self.final_price:
            self.final_price = self.agreed_price - self.discount_amount
        super().save(*args, **kwargs)


class BoothLayout(models.Model):
    """展位布局图"""
    exhibition = models.ForeignKey(
        Exhibition, on_delete=models.CASCADE,
        related_name='layout_images',
        verbose_name='所属展会'
    )
    name = models.CharField('名称', max_length=100)
    description = models.TextField('描述', blank=True)
    image = models.ImageField('布局图', upload_to='exhibition_layouts/')
    floor = models.IntegerField('楼层', default=1)
    is_active = models.BooleanField('启用', default=True)
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    
    class Meta:
        verbose_name = '展位布局图'
        verbose_name_plural = '展位布局图'
        db_table = 'booth_layouts'
        ordering = ['floor', 'name']
    
    def __str__(self):
        return f"{self.exhibition.name} - {self.name}"
