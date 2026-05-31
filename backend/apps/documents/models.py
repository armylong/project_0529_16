from django.db import models
from django.contrib.auth import get_user_model
from apps.exhibitions.models import Exhibition
from apps.exhibitors.models import Exhibitor

User = get_user_model()


class DocumentTemplate(models.Model):
    """资料模板"""
    name = models.CharField('模板名称', max_length=200)
    description = models.TextField('描述', blank=True)
    required = models.BooleanField('是否必需', default=True)
    file_template = models.FileField('模板文件', upload_to='document_templates/', blank=True, null=True)
    allowed_extensions = models.CharField('允许的文件类型', max_length=200, default='pdf,doc,docx,jpg,png', help_text='逗号分隔的文件扩展名')
    max_file_size = models.IntegerField('最大文件大小(MB)', default=10)
    sort_order = models.IntegerField('排序', default=0)
    is_active = models.BooleanField('启用', default=True)
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    
    class Meta:
        verbose_name = '资料模板'
        verbose_name_plural = '资料模板'
        db_table = 'document_templates'
        ordering = ['sort_order', 'name']
    
    def __str__(self):
        return self.name


class Document(models.Model):
    """资料提交"""
    STATUS_CHOICES = [
        ('draft', '草稿'),
        ('submitted', '已提交'),
        ('under_review', '审核中'),
        ('approved', '已通过'),
        ('rejected', '已驳回'),
        ('expired', '已过期'),
    ]
    
    exhibition = models.ForeignKey(
        Exhibition, on_delete=models.CASCADE,
        related_name='documents',
        verbose_name='所属展会'
    )
    exhibitor = models.ForeignKey(
        Exhibitor, on_delete=models.CASCADE,
        related_name='documents',
        verbose_name='提交展商'
    )
    template = models.ForeignKey(
        DocumentTemplate, on_delete=models.SET_NULL,
        related_name='documents',
        verbose_name='资料模板',
        null=True, blank=True
    )
    
    title = models.CharField('资料标题', max_length=200)
    description = models.TextField('资料说明', blank=True)
    file = models.FileField('文件', upload_to='submitted_documents/')
    file_size = models.IntegerField('文件大小(字节)', default=0)
    file_type = models.CharField('文件类型', max_length=50, blank=True)
    
    status = models.CharField('状态', max_length=20, choices=STATUS_CHOICES, default='draft')
    submitted_at = models.DateTimeField('提交时间', null=True, blank=True)
    
    # 审核信息
    reviewer = models.ForeignKey(
        User, on_delete=models.SET_NULL,
        related_name='reviewed_documents',
        verbose_name='审核人',
        null=True, blank=True
    )
    reviewed_at = models.DateTimeField('审核时间', null=True, blank=True)
    review_comment = models.TextField('审核意见', blank=True)
    
    # 版本控制
    version = models.IntegerField('版本号', default=1)
    previous_version = models.ForeignKey(
        'self', on_delete=models.SET_NULL,
        related_name='next_versions',
        verbose_name='上一版本',
        null=True, blank=True
    )
    
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)
    
    class Meta:
        verbose_name = '资料提交'
        verbose_name_plural = '资料提交'
        db_table = 'documents'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.exhibitor.company_name} - {self.title}"
    
    def save(self, *args, **kwargs):
        if self.file:
            self.file_size = self.file.size
            # 获取文件扩展名
            name = self.file.name
            if '.' in name:
                self.file_type = name.split('.')[-1].lower()
        super().save(*args, **kwargs)


class DocumentChecklist(models.Model):
    """资料清单"""
    exhibition = models.ForeignKey(
        Exhibition, on_delete=models.CASCADE,
        related_name='document_checklists',
        verbose_name='所属展会'
    )
    exhibitor = models.ForeignKey(
        Exhibitor, on_delete=models.CASCADE,
        related_name='document_checklists',
        verbose_name='展商'
    )
    template = models.ForeignKey(
        DocumentTemplate, on_delete=models.CASCADE,
        related_name='checklists',
        verbose_name='资料模板'
    )
    
    is_submitted = models.BooleanField('已提交', default=False)
    submitted_document = models.ForeignKey(
        Document, on_delete=models.SET_NULL,
        related_name='checklist_items',
        verbose_name='提交的资料',
        null=True, blank=True
    )
    deadline = models.DateField('截止日期', null=True, blank=True)
    reminder_sent = models.BooleanField('已发送提醒', default=False)
    
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)
    
    class Meta:
        verbose_name = '资料清单'
        verbose_name_plural = '资料清单'
        db_table = 'document_checklists'
        unique_together = ['exhibition', 'exhibitor', 'template']
    
    def __str__(self):
        return f"{self.exhibitor.company_name} - {self.template.name}"
