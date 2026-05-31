from django.urls import path
from .views import (
    ServiceCategoryListView, ServiceCategoryCreateView,
    ServiceApplicationListView, ServiceApplicationDetailView,
    ServiceApplicationCreateView, ServiceApplicationUpdateView,
    ServiceApplicationAuditView, ServiceFeedbackCreateView,
    ServiceApplicationStatisticsView
)

urlpatterns = [
    path('categories/', ServiceCategoryListView.as_view(), name='service-category-list'),
    path('categories/create/', ServiceCategoryCreateView.as_view(), name='service-category-create'),
    path('', ServiceApplicationListView.as_view(), name='service-application-list'),
    path('statistics/', ServiceApplicationStatisticsView.as_view(), name='service-statistics'),
    path('create/', ServiceApplicationCreateView.as_view(), name='service-application-create'),
    path('<int:pk>/', ServiceApplicationDetailView.as_view(), name='service-application-detail'),
    path('<int:pk>/update/', ServiceApplicationUpdateView.as_view(), name='service-application-update'),
    path('<int:pk>/audit/', ServiceApplicationAuditView.as_view(), name='service-application-audit'),
    path('<int:application_id>/feedbacks/', ServiceFeedbackCreateView.as_view(), name='service-feedback-create'),
]
