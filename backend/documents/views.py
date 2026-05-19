from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.http import FileResponse
from docx import Document as DocxDocument

from .models import Document, DocumentFieldValue
from .serializers import DocumentSerializer, DocumentCreateSerializer


class DocumentViewSet(viewsets.ModelViewSet):
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        user = self.request.user
        # admin и chairman видят все документы, member — только свои
        if user.role in ('admin', 'chairman'):
            return Document.objects.all().order_by('-created_at')
        return Document.objects.filter(author=user).order_by('-created_at')

    def get_serializer_class(self):
        if self.action == 'create':
            return DocumentCreateSerializer
        return DocumentSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    @action(detail=True, methods=['post'])
    def submit(self, request, pk=None):
        """Отправить документ на согласование"""
        document = self.get_object()
        if document.author != request.user:
            return Response({'error': 'Нет доступа'}, status=status.HTTP_403_FORBIDDEN)
        if document.status != 'draft':
            return Response({'error': 'Только черновик можно отправить на согласование'}, status=status.HTTP_400_BAD_REQUEST)
        document.status = 'review'
        document.save()
        return Response(DocumentSerializer(document).data)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        """Утвердить документ (только chairman)"""
        if request.user.role not in ('chairman', 'admin'):
            return Response({'error': 'Нет доступа'}, status=status.HTTP_403_FORBIDDEN)
        document = self.get_object()
        if document.status != 'review':
            return Response({'error': 'Документ не на согласовании'}, status=status.HTTP_400_BAD_REQUEST)
        document.status = 'approved'
        document.rejection_comment = ''
        document.save()
        return Response(DocumentSerializer(document).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        """Отклонить документ (только chairman)"""
        if request.user.role not in ('chairman', 'admin'):
            return Response({'error': 'Нет доступа'}, status=status.HTTP_403_FORBIDDEN)
        document = self.get_object()
        if document.status != 'review':
            return Response({'error': 'Документ не на согласовании'}, status=status.HTTP_400_BAD_REQUEST)
        comment = request.data.get('comment', '')
        if not comment:
            return Response({'error': 'Укажите причину отклонения'}, status=status.HTTP_400_BAD_REQUEST)
        document.status = 'rejected'
        document.rejection_comment = comment
        document.save()
        return Response(DocumentSerializer(document).data)

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        document = self.get_object()

        import os
        from docxtpl import DocxTemplate

        os.makedirs('generated_docs', exist_ok=True)
        filename = f'document_{document.id}.docx'
        filepath = f'generated_docs/{filename}'

        # Если у шаблона есть загруженный .docx файл — используем его
        if document.template.file:
            tpl = DocxTemplate(document.template.file.path)
            context = {fv.field_name: fv.value for fv in document.field_values.all()}
            tpl.render(context)
            tpl.save(filepath)
        else:
            # Fallback — генерируем простой документ
            doc = DocxDocument()
            doc.add_heading(document.title, level=1)
            for fv in document.field_values.all():
                doc.add_paragraph(f'{fv.field_name}: {fv.value}')
            doc.save(filepath)

        return FileResponse(open(filepath, 'rb'), as_attachment=True, filename=filename)

    @action(detail=False, methods=['get'])
    def by_event(self, request):
        """Получить все документы по названию мероприятия для автоподстановки"""
        event_name = request.query_params.get('event_name', '')
        if not event_name:
            return Response({'error': 'Укажите event_name'}, status=status.HTTP_400_BAD_REQUEST)
        docs = Document.objects.filter(
            author=request.user,
            event_name=event_name
        ).prefetch_related('field_values')
        return Response(DocumentSerializer(docs, many=True).data)