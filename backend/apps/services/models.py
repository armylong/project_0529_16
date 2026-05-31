from django.db import models
from apps.exhibitions.models import Exhibition
from apps.exhibitors.models import Exhibitor


class ServiceCategory(models.Model):
    """服务类别"""
    name = models.CharField('服务名称', max_length=100)
    code = models.CharField('服务代码', max_length=50, unique=True)
    description = models.TextField('描述', blank=True)
    icon = models.CharField('图标', max_length=50, blank=True)
    base_price = models.DecimalField('基础价格', max_digits=12, decimal_places=2, default=0)
    is_active = models.BooleanField('启用', default=True)
    sort_order = models.IntegerField('排序', default=0)
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    
    class Meta:
        verbose_name = '服务类别'
        verbose_name_plural = '服务类别'
        db_table = 'service_categories'
        ordering = ['sort_order', 'name']
    
    def __str__(self):
        return self.name


class ServiceApplication(models.Model):
    """服务申请"""
    STATUS_CHOICES = [
        ('pending', '待审核'),
        ('approved', '已批准'),
        ('rejected', '已拒绝'),
        ('processing', '处理中'),
        ('completed', '已完成'),
        ('cancelled', '已取消'),
    ]
    
    exhibition = models.ForeignKey(
        Exhibition, on_delete=models.CASCADE,
        related_name='service_applications',
        verbose_name='所属展会'
    )
    exhibitor = models.ForeignKey(
        Exhibitor, on_delete=models.CASCADE,
        related_name='service_applications',
        verbose_name='申请展商'
    )
    category = models.ForeignKey(
        ServiceCategory, on_delete=models.PROTECT,
        related_name='applications',
        verbose_name='服务类别'
    )
    
    title = models.CharField('申请标题', max_length=200)
    description = models.TextField('申请说明')
    quantity = models.IntegerField('数量', default=1)
    unit_price = models.DecimalField('单价', max_digits=12, decimal_places=2, default=0)
    total_price = models.DecimalField('总价', max_digits=12, decimal_places=2, default=0)
    
    status = models.CharField('状态', max_length=20, choices=STATUS_CHOICES, default='pending')
    processing_date = models.DateField('处理日期', null=True, blank=True)
    completion_date = models.DateField('完成日期', null=True, blank=True)
    
    handler = models.CharField('处理人', max_length=100, blank=True)
    handler_comment = models.TextField('处理意见', blank=True)
    handler_attachment = models.FileField('处理附件', upload_to='service_attachments/', blank=True, null=True)
    
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)
    
    class Meta:
        verbose_name = '服务申请'
        verbose_name_plural = '服务申请'
        db_table = 'service_applications'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.exhibitor.company_name} - {self.title}"
    
    def save(self, *args, **kwargs):
        if not self.unit_price:
            self.unit_price = self.category.base_price
        self.total_price = self.unit_price * self.quantity
        super().save(*args, **kwargs)


class ServiceFeedback(models.Model):
    """服务反馈"""
    RATING_CHOICES = [
        (1, '非常不满意'),
        (2, '不满意'),
        (3, '一般'),
        (4, '满意'),
        (5, '非常满意'),
    ]
    
    application = models.ForeignKey(
        ServiceApplication, on_delete=models.CASCADE,
        related_name='feedbacks',
        verbose_name='服务申请'
    )
    rating = models.IntegerField('评分', choices=RATING_CHOICES)
    comment = models.TextField('评价内容')
    attachment = models.FileField('附件', upload_to='service_feedbacks/', blank=True, null=True)
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    
    class Meta:
        verbose_name = '服务反馈'
        verbose_name_plural = '服务反馈'
        db_table = 'service_feedbacks'
        ordering = ['-created_at']
