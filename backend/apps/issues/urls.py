from django.urls import path
from .views import (
    IssueListView, IssueDetailView, IssueCreateView,
    IssueUpdateView, IssueAssignView, IssueProcessView,
    IssueResolveView, IssueCloseView, IssueReopenView,
    IssueCommentCreateView, IssueStatisticsView, MyIssuesView
)

urlpatterns = [
    path('', IssueListView.as_view(), name='issue-list'),
    path('my-issues/', MyIssuesView.as_view(), name='my-issues'),
    path('statistics/', IssueStatisticsView.as_view(), name='issue-statistics'),
    path('create/', IssueCreateView.as_view(), name='issue-create'),
    path('<int:pk>/', IssueDetailView.as_view(), name='issue-detail'),
    path('<int:pk>/update/', IssueUpdateView.as_view(), name='issue-update'),
    path('<int:pk>/assign/', IssueAssignView.as_view(), name='issue-assign'),
    path('<int:pk>/process/', IssueProcessView.as_view(), name='issue-process'),
    path('<int:pk>/resolve/', IssueResolveView.as_view(), name='issue-resolve'),
    path('<int:pk>/close/', IssueCloseView.as_view(), name='issue-close'),
    path('<int:pk>/reopen/', IssueReopenView.as_view(), name='issue-reopen'),
    path('<int:issue_id>/comments/', IssueCommentCreateView.as_view(), name='issue-comment-create'),
]
