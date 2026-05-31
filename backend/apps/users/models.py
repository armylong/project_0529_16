from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """自定义用户模型"""
    ROLE_CHOICES = [
        ('admin', '系统管理员'),
        ('organizer', '展会组织者'),
        ('exhibitor', '展商'),
        ('constructor', '搭建商'),
        ('auditor', '审核员'),
    ]
    
    role = models.CharField('角色', max_length=20, choices=ROLE_CHOICES, default='exhibitor')
    phone = models.CharField('手机号', max_length=20, blank=True)
    company_name = models.CharField('公司名称', max_length=100, blank=True)
    avatar = models.ImageField('头像', upload_to='avatars/', blank=True, null=True)
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)
    
    class Meta:
        verbose_name = '用户'
        verbose_name_plural = '用户'
        db_table = 'users'
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
