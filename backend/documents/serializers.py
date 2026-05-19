from rest_framework import serializers
from .models import Document, DocumentFieldValue
from templates_app.serializers import TemplateSerializer


class DocumentFieldValueSerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentFieldValue
        fields = ('id', 'field_name', 'value')


class DocumentSerializer(serializers.ModelSerializer):
    field_values = DocumentFieldValueSerializer(many=True, read_only=True)
    author_name = serializers.SerializerMethodField()
    template_name = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = (
            'id', 'title', 'template', 'template_name',
            'author', 'author_name', 'event_name',
            'status', 'rejection_comment',
            'created_at', 'updated_at', 'field_values'
        )
        read_only_fields = ('author', 'created_at', 'updated_at')

    def get_author_name(self, obj):
        return f'{obj.author.first_name} {obj.author.last_name}'.strip() or obj.author.username

    def get_template_name(self, obj):
        return obj.template.name


class DocumentCreateSerializer(serializers.ModelSerializer):
    field_values = DocumentFieldValueSerializer(many=True)

    class Meta:
        model = Document
        fields = ('title', 'template', 'event_name', 'field_values')

    def create(self, validated_data):
        field_values_data = validated_data.pop('field_values')
        request = self.context.get('request')
        document = Document.objects.create(
            author=request.user,
            **validated_data
        )
        for fv in field_values_data:
            DocumentFieldValue.objects.create(document=document, **fv)
        return document