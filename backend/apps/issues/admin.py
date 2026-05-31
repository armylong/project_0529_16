from django.contrib import admin
from .models import Issue, IssueComment


class IssueCommentInline(admin.TabularInline):
    model = IssueComment
    extra = 0
    readonly_fields = ['created_at']


@admin.register(Issue)
class IssueAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'issue_type', 'priority', 'status',
        'location', 'reporter', 'assignee', 'created_at'
    ]
    list_filter = ['status', 'priority', 'issue_type', 'created_at']
    search_fields = ['title', 'description', 'location']
    inlines = [IssueCommentInline]
    date_hierarchy = 'created_at'


@admin.register(IssueComment)
class IssueCommentAdmin(admin.ModelAdmin):
    list_display = ['issue', 'author', 'is_internal', 'created_at']
    list_filter = ['is_internal', 'created_at']
