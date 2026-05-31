from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class Exhibition(models.Model):
    """展会模型"""
    STATUS_CHOICES = [
        ('draft', '草稿'),
        ('published', '已发布'),
        ('registration', '报名中'),
        ('ongoing', '进行中'),
        ('ended', '已结束'),
        ('cancelled', '已取消'),
    ]
    
    name = models.CharField('展会名称', max_length=200)
    code = models.CharField('展会代码', max_length=50, unique=True)
    description = models.TextField('展会描述', blank=True)
    location = models.CharField('举办地点', max_length=200)
    venue = models.CharField('展馆名称', max_length=200)
    
    start_date = models.DateField('开始日期')
    end_date = models.DateField('结束日期')
    setup_start_date = models.DateField('搭建开始日期')
    setup_end_date = models.DateField('搭建结束日期')
    teardown_date = models.DateField('撤展日期')
    
    status = models.CharField('状态', max_length=20, choices=STATUS_CHOICES, default='draft')
    max_booths = models.IntegerField('最大展位数量', default=0)
    registered_booths = models.IntegerField('已报名展位', default=0)
    
    organizer = models.ForeignKey(
        User, on_delete=models.CASCADE, 
        related_name='organized_exhibitions',
        verbose_name='组织者',
        limit_choices_to={'role': 'organizer'}
    )
    
    banner = models.ImageField('展会海报', upload_to='exhibition_banners/', blank=True, null=True)
    brochure = models.FileField('展会手册', upload_to='exhibition_brochures/', blank=True, null=True)
    
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)
    
    class Meta:
        verbose_name = '展会'
        verbose_name_plural = '展会'
        db_table = 'exhibitions'
        ordering = ['-start_date']
    
    def __str__(self):
        return self.name
    
    def get_progress_percentage(self):
        """获取展会进度百分比"""
        from django.utils import timezone
        today = timezone.now().date()
        
        if today < self.setup_start_date:
            return 0
        elif today > self.end_date:
            return 100
        else:
            total_days = (self.end_date - self.setup_start_date).days
            passed_days = (today - self.setup_start_date).days
            return min(100, int((passed_days / total_days) * 100))


class ExhibitionPhase(models.Model):
    """展会阶段"""
    exhibition = models.ForeignKey(
        Exhibition, on_delete=models.CASCADE,
        related_name='phases',
        verbose_name='所属展会'
    )
    name = models.CharField('阶段名称', max_length=100)
    description = models.TextField('阶段描述', blank=True)
    start_date = models.DateField('开始日期')
    end_date = models.DateField('结束日期')
    sort_order = models.IntegerField('排序', default=0)
    
    class Meta:
        verbose_name = '展会阶段'
        verbose_name_plural = '展会阶段'
        db_table = 'exhibition_phases'
        ordering = ['sort_order', 'start_date']
    
    def __str__(self):
        return f"{self.exhibition.name} - {self.name}"
