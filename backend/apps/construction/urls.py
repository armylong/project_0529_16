from django.urls import path
from .views import (
    ConstructionTaskListView, ConstructionTaskDetailView,
    ConstructionTaskCreateView, ConstructionTaskUpdateView,
    ConstructionTaskProgressUpdateView, ConstructionTaskInspectionView,
    ConstructionMaterialCreateView, ConstructionScheduleCreateView,
    ConstructionDashboardView, MyConstructionTasksView
)

urlpatterns = [
    path('', ConstructionTaskListView.as_view(), name='construction-task-list'),
    path('dashboard/', ConstructionDashboardView.as_view(), name='construction-dashboard'),
    path('my-tasks/', MyConstructionTasksView.as_view(), name='my-construction-tasks'),
    path('create/', ConstructionTaskCreateView.as_view(), name='construction-task-create'),
    path('<int:pk>/', ConstructionTaskDetailView.as_view(), name='construction-task-detail'),
    path('<int:pk>/update/', ConstructionTaskUpdateView.as_view(), name='construction-task-update'),
    path('<int:pk>/progress/', ConstructionTaskProgressUpdateView.as_view(), name='construction-task-progress'),
    path('<int:pk>/inspect/', ConstructionTaskInspectionView.as_view(), name='construction-task-inspect'),
    path('<int:task_id>/materials/', ConstructionMaterialCreateView.as_view(), name='construction-material-create'),
    path('<int:task_id>/schedules/', ConstructionScheduleCreateView.as_view(), name='construction-schedule-create'),
]
