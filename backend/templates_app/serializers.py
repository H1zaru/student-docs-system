from rest_framework import serializers
from .models import Template, TemplateField


class TemplateFieldSerializer(serializers.ModelSerializer):
    class Meta:
        model = TemplateField
        fields = ('id', 'name', 'label', 'field_type', 'required', 'order', 'options')


class TemplateSerializer(serializers.ModelSerializer):
    fields = TemplateFieldSerializer(many=True, read_only=True)

    class Meta:
        model = Template
        fields = ('id', 'name', 'document_type', 'description', 'file', 'created_at', 'fields')