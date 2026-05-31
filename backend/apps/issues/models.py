from django.db import models
from django.contrib.auth import get_user_model
from apps.exhibitions.models import Exhibition
from apps.exhibitors.models import Exhibitor

User = get_user_model()


class Issue(models.Model):
    """现场问题"""
    STATUS_CHOICES = [
        ('reported', '已上报'),
        ('confirmed', '已确认'),
        ('assigned', '已分配'),
        ('processing', '处理中'),
        ('resolved', '已解决'),
        ('closed', '已关闭'),
        ('reopened', '重新打开'),
    ]
    
    PRIORITY_CHOICES = [
        ('low', '低'),
        ('medium', '中'),
        ('high', '高'),
        ('urgent', '紧急'),
    ]
    
    TYPE_CHOICES = [
        ('facility', '设施故障'),
        ('safety', '安全隐患'),
        ('service', '服务问题'),
        ('construction', '搭建问题'),
        ('cleaning', '清洁问题'),
        ('noise', '噪音投诉'),
        ('other', '其他'),
    ]
    
    exhibition = models.ForeignKey(
        Exhibition, on_delete=models.CASCADE,
        related_name='issues',
        verbose_name='所属展会'
    )
    exhibitor = models.ForeignKey(
        Exhibitor, on_delete=models.CASCADE,
        related_name='reported_issues',
        verbose_name='上报展商',
        null=True, blank=True
    )
    reporter = models.ForeignKey(
        User, on_delete=models.CASCADE,
        related_name='reported_issues',
        verbose_name='上报人'
    )
    
    title = models.CharField('问题标题', max_length=200)
    description = models.TextField('问题描述')
    issue_type = models.CharField('问题类型', max_length=20, choices=TYPE_CHOICES)
    priority = models.CharField('优先级', max_length=10, choices=PRIORITY_CHOICES, default='medium')
    location = models.CharField('问题位置', max_length=200, blank=True)
    
    status = models.CharField('状态', max_length=20, choices=STATUS_CHOICES, default='reported')
    
    # 分配处理
    assignee = models.ForeignKey(
        User, on_delete=models.SET_NULL,
        related_name='assigned_issues',
        verbose_name='处理人',
        null=True, blank=True
    )
    assigned_at = models.DateTimeField('分配时间', null=True, blank=True)
    
    # 解决信息
    resolution = models.TextField('解决方案', blank=True)
    resolved_at = models.DateTimeField('解决时间', null=True, blank=True)
    resolved_by = models.ForeignKey(
        User, on_delete=models.SET_NULL,
        related_name='resolved_issues',
        verbose_name='解决人',
        null=True, blank=True
    )
    
    # 附件
    attachment = models.FileField('附件', upload_to='issue_attachments/', blank=True, null=True)
    photo = models.ImageField('现场照片', upload_to='issue_photos/', blank=True, null=True)
    
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)
    
    class Meta:
        verbose_name = '现场问题'
        verbose_name_plural = '现场问题'
        db_table = 'issues'
        ordering = ['-priority', '-created_at']
    
    def __str__(self):
        return f"[{self.get_priority_display()}] {self.title}"
    
    def get_response_time(self):
        """获取响应时间(分钟)"""
        if self.assigned_at:
            from django.utils import timezone
            return int((self.assigned_at - self.created_at).total_seconds() / 60)
        return None
    
    def get_resolution_time(self):
        """获取解决时间(分钟)"""
        if self.resolved_at:
            from django.utils import timezone
            return int((self.resolved_at - self.created_at).total_seconds() / 60)
        return None


class IssueComment(models.Model):
    """问题评论/处理记录"""
    issue = models.ForeignKey(
        Issue, on_delete=models.CASCADE,
        related_name='comments',
        verbose_name='问题'
    )
    author = models.ForeignKey(
        User, on_delete=models.CASCADE,
        related_name='issue_comments',
        verbose_name='作者'
    )
    content = models.TextField('内容')
    is_internal = models.BooleanField('内部备注', default=False, help_text='内部备注仅工作人员可见')
    attachment = models.FileField('附件', upload_to='issue_comment_attachments/', blank=True, null=True)
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    
    class Meta:
        verbose_name = '问题评论'
        verbose_name_plural = '问题评论'
        db_table = 'issue_comments'
        ordering = ['created_at']
