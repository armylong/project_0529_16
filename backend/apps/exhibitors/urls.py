from django.urls import path
from .views import (
    ExhibitorListView, ExhibitorDetailView,
    ExhibitorCreateView, ExhibitorUpdateView,
    ExhibitorDeleteView, ExhibitorAuditView,
    ExhibitorDashboardView, ExhibitorNoteCreateView
)

urlpatterns = [
    path('', ExhibitorListView.as_view(), name='exhibitor-list'),
    path('dashboard/', ExhibitorDashboardView.as_view(), name='exhibitor-dashboard'),
    path('create/', ExhibitorCreateView.as_view(), name='exhibitor-create'),
    path('<int:pk>/', ExhibitorDetailView.as_view(), name='exhibitor-detail'),
    path('<int:pk>/update/', ExhibitorUpdateView.as_view(), name='exhibitor-update'),
    path('<int:pk>/delete/', ExhibitorDeleteView.as_view(), name='exhibitor-delete'),
    path('<int:pk>/audit/', ExhibitorAuditView.as_view(), name='exhibitor-audit'),
    path('<int:exhibitor_id>/notes/', ExhibitorNoteCreateView.as_view(), name='exhibitor-note-create'),
]
