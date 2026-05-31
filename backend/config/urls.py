"""
URL configuration for exhibition_system project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.users.urls')),
    path('api/exhibitions/', include('apps.exhibitions.urls')),
    path('api/exhibitors/', include('apps.exhibitors.urls')),
    path('api/booths/', include('apps.booths.urls')),
    path('api/services/', include('apps.services.urls')),
    path('api/construction/', include('apps.construction.urls')),
    path('api/documents/', include('apps.documents.urls')),
    path('api/issues/', include('apps.issues.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
