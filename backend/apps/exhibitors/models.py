from django.db import models
from django.contrib.auth import get_user_model
from apps.exhibitions.models import Exhibition

User = get_user_model()


class Exhibitor(models.Model):
    """展商模型"""
    STATUS_CHOICES = [
        ('pending', '待审核'),
        ('approved', '已通过'),
        ('rejected', '已拒绝'),
        ('cancelled', '已取消'),
    ]
    
    COMPANY_TYPE_CHOICES = [
        ('manufacturer', '制造商'),
        ('distributor', '经销商'),
        ('service', '服务商'),
        ('association', '行业协会'),
        ('media', '媒体'),
        ('other', '其他'),
    ]
    
    exhibition = models.ForeignKey(
        Exhibition, on_delete=models.CASCADE,
        related_name='exhibitors',
        verbose_name='所属展会'
    )
    user = models.ForeignKey(
        User, on_delete=models.CASCADE,
        related_name='exhibitor_profiles',
        verbose_name='关联用户',
        limit_choices_to={'role': 'exhibitor'}
    )
    
    # 公司信息
    company_name = models.CharField('公司名称', max_length=200)
    company_type = models.CharField('公司类型', max_length=20, choices=COMPANY_TYPE_CHOICES, default='manufacturer')
    business_license = models.CharField('营业执照号', max_length=100, blank=True)
    tax_number = models.CharField('税务登记号', max_length=100, blank=True)
    
    # 联系信息
    contact_name = models.CharField('联系人姓名', max_length=100)
    contact_phone = models.CharField('联系人电话', max_length=20)
    contact_email = models.EmailField('联系人邮箱')
    company_address = models.TextField('公司地址', blank=True)
    company_website = models.URLField('公司网站', blank=True)
    
    # 展会信息
    booth_number = models.CharField('展位号', max_length=50, blank=True)
    booth_area = models.DecimalField('展位面积(㎡)', max_digits=8, decimal_places=2, default=0)
    
    # 状态
    status = models.CharField('状态', max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # 简介
    company_introduction = models.TextField('公司简介', blank=True)
    products_description = models.TextField('展品描述', blank=True)
    logo = models.ImageField('公司Logo', upload_to='exhibitor_logos/', blank=True, null=True)
    
    # 审核信息
    auditor = models.ForeignKey(
        User, on_delete=models.SET_NULL,
        related_name='audited_exhibitors',
        verbose_name='审核人',
        null=True, blank=True,
        limit_choices_to={'role__in': ['admin', 'auditor', 'organizer']}
    )
    audit_time = models.DateTimeField('审核时间', null=True, blank=True)
    audit_comment = models.TextField('审核意见', blank=True)
    
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)
    
    class Meta:
        verbose_name = '展商'
        verbose_name_plural = '展商'
        db_table = 'exhibitors'
        unique_together = ['exhibition', 'user']
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.company_name} - {self.exhibition.name}"
    
    def get_progress_status(self):
        """获取展商进度状态"""
        from apps.documents.models import Document
        from apps.construction.models import ConstructionTask
        
        # 检查资料提交
        docs_submitted = Document.objects.filter(
            exhibitor=self, 
            status='approved'
        ).count()
        docs_required = 3  # 假设需要3份资料
        
        # 检查搭建任务
        construction_tasks = ConstructionTask.objects.filter(exhibitor=self)
        construction_completed = construction_tasks.filter(
            status__in=['completed', 'accepted']
        ).count()
        construction_total = construction_tasks.count()
        
        return {
            'registration': self.status == 'approved',
            'documents': docs_submitted >= docs_required,
            'documents_progress': f"{docs_submitted}/{docs_required}",
            'construction': construction_completed == construction_total if construction_total > 0 else False,
            'construction_progress': f"{construction_completed}/{construction_total}",
            'overall_ready': (
                self.status == 'approved' and 
                docs_submitted >= docs_required and 
                (construction_completed == construction_total if construction_total > 0 else True)
            )
        }


class ExhibitorNote(models.Model):
    """展商备注"""
    exhibitor = models.ForeignKey(
        Exhibitor, on_delete=models.CASCADE,
        related_name='notes',
        verbose_name='展商'
    )
    author = models.ForeignKey(
        User, on_delete=models.CASCADE,
        related_name='exhibitor_notes',
        verbose_name='作者'
    )
    content = models.TextField('内容')
    is_important = models.BooleanField('重要标记', default=False)
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    
    class Meta:
        verbose_name = '展商备注'
        verbose_name_plural = '展商备注'
        db_table = 'exhibitor_notes'
        ordering = ['-created_at']
