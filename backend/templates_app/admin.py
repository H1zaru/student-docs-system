from django.contrib import admin
from .models import Template, TemplateField


class TemplateFieldInline(admin.TabularInline):
    model = TemplateField
    extra = 1


@admin.register(Template)
class TemplateAdmin(admin.ModelAdmin):
    inlines = [TemplateFieldInline]
    list_display = ('name', 'document_type', 'created_at')