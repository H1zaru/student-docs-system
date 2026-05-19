from django.db import models
from django.conf import settings
from templates_app.models import Template


class Document(models.Model):
    STATUS_CHOICES = [
        ('draft', 'Черновик'),
        ('review', 'На согласовании'),
        ('approved', 'Утверждён'),
        ('rejected', 'Отклонён'),
    ]

    title = models.CharField(max_length=255)
    template = models.ForeignKey(
        Template,
        on_delete=models.PROTECT,
        related_name='documents'
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='documents'
    )
    event_name = models.CharField(max_length=255, blank=True)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='draft'
    )
    rejection_comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


class DocumentFieldValue(models.Model):
    document = models.ForeignKey(
        Document,
        on_delete=models.CASCADE,
        related_name='field_values'
    )
    field_name = models.CharField(max_length=100)
    value = models.TextField(blank=True)

    def __str__(self):
        return f'{self.document.title} → {self.field_name}'