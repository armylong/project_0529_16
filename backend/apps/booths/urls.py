from django.urls import path
from .views import (
    BoothListView, BoothDetailView, BoothCreateView,
    BoothUpdateView, BoothDeleteView, BoothStatisticsView,
    BoothReservationListView, BoothReservationCreateView,
    BoothReservationUpdateView, BoothReservationConfirmView,
    BoothLayoutListView, BoothLayoutCreateView,
    ExhibitionBoothMapView
)

urlpatterns = [
    # 展位管理
    path('', BoothListView.as_view(), name='booth-list'),
    path('statistics/', BoothStatisticsView.as_view(), name='booth-statistics'),
    path('create/', BoothCreateView.as_view(), name='booth-create'),
    path('<int:pk>/', BoothDetailView.as_view(), name='booth-detail'),
    path('<int:pk>/update/', BoothUpdateView.as_view(), name='booth-update'),
    path('<int:pk>/delete/', BoothDeleteView.as_view(), name='booth-delete'),
    
    # 展位预订
    path('reservations/', BoothReservationListView.as_view(), name='booth-reservation-list'),
    path('reservations/create/', BoothReservationCreateView.as_view(), name='booth-reservation-create'),
    path('reservations/<int:pk>/', BoothReservationUpdateView.as_view(), name='booth-reservation-update'),
    path('reservations/<int:pk>/confirm/', BoothReservationConfirmView.as_view(), name='booth-reservation-confirm'),
    
    # 布局图
    path('layouts/', BoothLayoutListView.as_view(), name='booth-layout-list'),
    path('layouts/create/', BoothLayoutCreateView.as_view(), name='booth-layout-create'),
    
    # 展位地图
    path('exhibition/<int:exhibition_id>/map/', ExhibitionBoothMapView.as_view(), name='exhibition-booth-map'),
]
