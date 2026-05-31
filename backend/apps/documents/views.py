from rest_framework import generics, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone

from .models import DocumentTemplate, Document, DocumentChecklist
from .serializers import (
    DocumentTemplateSerializer, DocumentListSerializer,
    DocumentDetailSerializer, DocumentCreateSerializer,
    DocumentReviewSerializer, DocumentChecklistSerializer,
    DocumentStatisticsSerializer
)


class DocumentTemplateListView(generics.ListAPIView):
    """资料模板列表"""
    queryset = DocumentTemplate.objects.filter(is_active=True)
    serializer_class = DocumentTemplateSerializer


class DocumentTemplateCreateView(generics.CreateAPIView):
    """创建资料模板"""
    queryset = DocumentTemplate.objects.all()
    serializer_class = DocumentTemplateSerializer


class DocumentListView(generics.ListAPIView):
    """资料列表"""
    queryset = Document.objects.all()
    serializer_class = DocumentListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['exhibition', 'exhibitor', 'template', 'status']
    search_fields = ['title', 'description']
    ordering = ['-created_at']
    
    def get_queryset(self):
        return super().get_queryset().select_related('exhibitor', 'template', 'reviewer')


class DocumentDetailView(generics.RetrieveAPIView):
    """资料详情"""
    queryset = Document.objects.all()
    serializer_class = DocumentDetailSerializer
    lookup_field = 'pk'


class DocumentCreateView(generics.CreateAPIView):
    """创建资料"""
    queryset = Document.objects.all()
    serializer_class = DocumentCreateSerializer


class DocumentUpdateView(generics.UpdateAPIView):
    """更新资料"""
    queryset = Document.objects.all()
    serializer_class = DocumentCreateSerializer
    lookup_field = 'pk'


class DocumentSubmitView(APIView):
    """提交资料"""
    
    def post(self, request, pk):
        try:
            document = Document.objects.get(pk=pk)
            document.status = 'submitted'
            document.submitted_at = timezone.now()
            document.save()
            return Response(DocumentDetailSerializer(document).data)
        except Document.DoesNotExist:
            return Response({'error': '资料不存在'}, status=status.HTTP_404_NOT_FOUND)


class DocumentReviewView(APIView):
    """审核资料"""
    
    def post(self, request, pk):
        try:
            document = Document.objects.get(pk=pk)
            serializer = DocumentReviewSerializer(document, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            
            document.status = serializer.validated_data.get('status')
            document.review_comment = serializer.validated_data.get('review_comment', '')
            document.reviewer = request.user
            document.reviewed_at = timezone.now()
            document.save()
            
            return Response(DocumentDetailSerializer(document).data)
        except Document.DoesNotExist:
            return Response({'error': '资料不存在'}, status=status.HTTP_404_NOT_FOUND)


class DocumentChecklistView(APIView):
    """获取资料清单"""
    
    def get(self, request):
        exhibition_id = request.query_params.get('exhibition')
        exhibitor_id = request.query_params.get('exhibitor')
        
        queryset = DocumentChecklist.objects.all()
        if exhibition_id:
            queryset = queryset.filter(exhibition_id=exhibition_id)
        if exhibitor_id:
            queryset = queryset.filter(exhibitor_id=exhibitor_id)
        
        serializer = DocumentChecklistSerializer(queryset.select_related('template', 'submitted_document'), many=True)
        return Response(serializer.data)


class DocumentStatisticsView(APIView):
    """资料统计"""
    
    def get(self, request):
        exhibition_id = request.query_params.get('exhibition')
        
        queryset = Document.objects.all()
        if exhibition_id:
            queryset = queryset.filter(exhibition_id=exhibition_id)
        
        total = queryset.count()
        draft = queryset.filter(status='draft').count()
        submitted = queryset.filter(status='submitted').count()
        under_review = queryset.filter(status='under_review').count()
        approved = queryset.filter(status='approved').count()
        rejected = queryset.filter(status='rejected').count()
        
        # 计算通过率 (已审核的文档中通过的比例)
        reviewed = approved + rejected
        approval_rate = (approved / reviewed * 100) if reviewed > 0 else 0
        
        data = {
            'total_documents': total,
            'draft_count': draft,
            'submitted_count': submitted,
            'under_review_count': under_review,
            'approved_count': approved,
            'rejected_count': rejected,
            'approval_rate': round(approval_rate, 2),
        }
        
        serializer = DocumentStatisticsSerializer(data)
        return Response(serializer.data)


class MyDocumentsView(generics.ListAPIView):
    """我的资料"""
    serializer_class = DocumentListSerializer
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'exhibitor':
            from apps.exhibitors.models import Exhibitor
            exhibitor_ids = Exhibitor.objects.filter(user=user).values_list('id', flat=True)
            return Document.objects.filter(exhibitor_id__in=exhibitor_ids)
        return Document.objects.filter(reviewer=user)
