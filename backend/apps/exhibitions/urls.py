from django.urls import path
from .views import (
    ExhibitionListView, ExhibitionDetailView,
    ExhibitionCreateView, ExhibitionUpdateView,
    ExhibitionDeleteView, ExhibitionDashboardView
)

urlpatterns = [
    path('', ExhibitionListView.as_view(), name='exhibition-list'),
    path('dashboard/', ExhibitionDashboardView.as_view(), name='exhibition-dashboard'),
    path('create/', ExhibitionCreateView.as_view(), name='exhibition-create'),
    path('<int:pk>/', ExhibitionDetailView.as_view(), name='exhibition-detail'),
    path('<int:pk>/update/', ExhibitionUpdateView.as_view(), name='exhibition-update'),
    path('<int:pk>/delete/', ExhibitionDeleteView.as_view(), name='exhibition-delete'),
]
