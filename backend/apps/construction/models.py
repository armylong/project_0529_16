from django.db import models
from django.contrib.auth import get_user_model
from apps.exhibitions.models import Exhibition
from apps.exhibitors.models import Exhibitor

User = get_user_model()


class ConstructionTask(models.Model):
    """搭建任务"""
    STATUS_CHOICES = [
        ('pending', '待开始'),
        ('in_progress', '进行中'),
        ('inspection', '待验收'),
        ('completed', '已完成'),
        ('accepted', '已验收'),
        ('delayed', '延期'),
        ('cancelled', '已取消'),
    ]
    
    TASK_TYPE_CHOICES = [
        ('booth_construction', '展位搭建'),
        ('decoration', '装饰装修'),
        ('electrical', '电气安装'),
        ('av_equipment', '视听设备'),
        ('furniture', '家具布置'),
        ('signage', '标识标牌'),
        ('other', '其他'),
    ]
    
    exhibition = models.ForeignKey(
        Exhibition, on_delete=models.CASCADE,
        related_name='construction_tasks',
        verbose_name='所属展会'
    )
    exhibitor = models.ForeignKey(
        Exhibitor, on_delete=models.CASCADE,
        related_name='construction_tasks',
        verbose_name='展商'
    )
    
    task_name = models.CharField('任务名称', max_length=200)
    task_type = models.CharField('任务类型', max_length=30, choices=TASK_TYPE_CHOICES)
    description = models.TextField('任务描述', blank=True)
    
    # 时间安排
    planned_start = models.DateTimeField('计划开始时间')
    planned_end = models.DateTimeField('计划结束时间')
    actual_start = models.DateTimeField('实际开始时间', null=True, blank=True)
    actual_end = models.DateTimeField('实际结束时间', null=True, blank=True)
    
    # 状态和进度
    status = models.CharField('状态', max_length=20, choices=STATUS_CHOICES, default='pending')
    progress = models.IntegerField('进度百分比', default=0)
    
    # 负责人
    constructor = models.ForeignKey(
        User, on_delete=models.SET_NULL,
        related_name='assigned_construction_tasks',
        verbose_name='搭建负责人',
        null=True, blank=True,
        limit_choices_to={'role': 'constructor'}
    )
    
    # 验收信息
    inspector = models.ForeignKey(
        User, on_delete=models.SET_NULL,
        related_name='inspected_tasks',
        verbose_name='验收人',
        null=True, blank=True
    )
    inspection_time = models.DateTimeField('验收时间', null=True, blank=True)
    inspection_comment = models.TextField('验收意见', blank=True)
    
    # 附件
    design_file = models.FileField('设计图纸', upload_to='construction_designs/', blank=True, null=True)
    completion_photo = models.ImageField('完成照片', upload_to='construction_photos/', blank=True, null=True)
    
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)
    
    class Meta:
        verbose_name = '搭建任务'
        verbose_name_plural = '搭建任务'
        db_table = 'construction_tasks'
        ordering = ['planned_start', '-created_at']
    
    def __str__(self):
        return f"{self.exhibitor.company_name} - {self.task_name}"
    
    def is_overdue(self):
        """检查是否延期"""
        from django.utils import timezone
        if self.status in ['pending', 'in_progress'] and self.planned_end < timezone.now():
            return True
        return False
    
    def get_delay_days(self):
        """获取延期天数"""
        from django.utils import timezone
        if self.is_overdue():
            return (timezone.now() - self.planned_end).days
        return 0


class ConstructionMaterial(models.Model):
    """搭建材料清单"""
    task = models.ForeignKey(
        ConstructionTask, on_delete=models.CASCADE,
        related_name='materials',
        verbose_name='搭建任务'
    )
    name = models.CharField('材料名称', max_length=200)
    specification = models.CharField('规格型号', max_length=200, blank=True)
    quantity = models.DecimalField('数量', max_digits=10, decimal_places=2)
    unit = models.CharField('单位', max_length=50, default='件')
    unit_price = models.DecimalField('单价', max_digits=12, decimal_places=2, default=0)
    supplier = models.CharField('供应商', max_length=200, blank=True)
    is_delivered = models.BooleanField('已送达', default=False)
    delivery_time = models.DateTimeField('送达时间', null=True, blank=True)
    
    class Meta:
        verbose_name = '搭建材料'
        verbose_name_plural = '搭建材料'
        db_table = 'construction_materials'
    
    def __str__(self):
        return f"{self.task.task_name} - {self.name}"
    
    @property
    def total_price(self):
        return self.quantity * self.unit_price


class ConstructionSchedule(models.Model):
    """搭建进度记录"""
    task = models.ForeignKey(
        ConstructionTask, on_delete=models.CASCADE,
        related_name='schedules',
        verbose_name='搭建任务'
    )
    date = models.DateField('日期')
    description = models.TextField('工作内容')
    progress = models.IntegerField('当日进度(%)', default=0)
    worker_count = models.IntegerField('工人数', default=0)
    issues = models.TextField('遇到的问题', blank=True)
    reporter = models.ForeignKey(
        User, on_delete=models.CASCADE,
        related_name='reported_schedules',
        verbose_name='记录人'
    )
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    
    class Meta:
        verbose_name = '搭建进度'
        verbose_name_plural = '搭建进度'
        db_table = 'construction_schedules'
        ordering = ['-date']
