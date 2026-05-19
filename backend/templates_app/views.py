import re
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from docx import Document as DocxDocument

from .models import Template, TemplateField
from .serializers import TemplateSerializer


class IsAdminRole(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user.is_authenticated
        return request.user.is_authenticated and request.user.role == 'admin'


class TemplateViewSet(viewsets.ModelViewSet):
    queryset = Template.objects.all()
    serializer_class = TemplateSerializer
    permission_classes = (IsAdminRole,)

    def create(self, request, *args, **kwargs):
        name = request.data.get('name', '')
        document_type = request.data.get('document_type', '')
        description = request.data.get('description', '')
        file = request.FILES.get('file')

        if not name or not document_type or not file:
            return Response(
                {'error': 'Укажите название, тип документа и загрузите файл'},
                status=status.HTTP_400_BAD_REQUEST
            )

        template = Template.objects.create(
            name=name,
            document_type=document_type,
            description=description,
            file=file,
        )

        # Извлекаем плейсхолдеры {{field_name}} из .docx
        doc = DocxDocument(file)
        placeholders = set()
        for para in doc.paragraphs:
            found = re.findall(r'\{\{(\w+)\}\}', para.text)
            placeholders.update(found)
        # Проверяем таблицы тоже
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    found = re.findall(r'\{\{(\w+)\}\}', cell.text)
                    placeholders.update(found)

        # Создаём поля шаблона из плейсхолдеров
        for i, placeholder in enumerate(sorted(placeholders)):
            TemplateField.objects.create(
                template=template,
                name=placeholder,
                label=placeholder.replace('_', ' ').capitalize(),
                field_type='text',
                required=True,
                order=i,
            )

        return Response(TemplateSerializer(template).data, status=status.HTTP_201_CREATED)