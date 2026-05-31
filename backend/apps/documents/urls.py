from django.urls import path
from .views import (
    DocumentTemplateListView, DocumentTemplateCreateView,
    DocumentListView, DocumentDetailView, DocumentCreateView,
    DocumentUpdateView, DocumentSubmitView, DocumentReviewView,
    DocumentChecklistView, DocumentStatisticsView, MyDocumentsView
)

urlpatterns = [
    path('templates/', DocumentTemplateListView.as_view(), name='document-template-list'),
    path('templates/create/', DocumentTemplateCreateView.as_view(), name='document-template-create'),
    path('', DocumentListView.as_view(), name='document-list'),
    path('my-documents/', MyDocumentsView.as_view(), name='my-documents'),
    path('statistics/', DocumentStatisticsView.as_view(), name='document-statistics'),
    path('checklist/', DocumentChecklistView.as_view(), name='document-checklist'),
    path('create/', DocumentCreateView.as_view(), name='document-create'),
    path('<int:pk>/', DocumentDetailView.as_view(), name='document-detail'),
    path('<int:pk>/update/', DocumentUpdateView.as_view(), name='document-update'),
    path('<int:pk>/submit/', DocumentSubmitView.as_view(), name='document-submit'),
    path('<int:pk>/review/', DocumentReviewView.as_view(), name='document-review'),
]
