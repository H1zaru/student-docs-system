from django.contrib import admin
from .models import Document, DocumentFieldValue


class DocumentFieldValueInline(admin.TabularInline):
    model = DocumentFieldValue
    extra = 0


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    inlines = [DocumentFieldValueInline]
    list_display = ('title', 'template', 'author', 'event_name', 'status', 'created_at')
    list_filter = ('status', 'template')
    search_fields = ('title', 'event_name')