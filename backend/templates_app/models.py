from django.db import models


class Template(models.Model):
    DOCUMENT_TYPES = [
        ('passport', 'Паспорт мероприятия'),
        ('order', 'Приказ'),
        ('memo', 'Служебная записка'),
        ('protocol', 'Протокол собрания'),
        ('report', 'Отчёт'),
    ]

    name = models.CharField(max_length=255)
    document_type = models.CharField(max_length=50, choices=DOCUMENT_TYPES)
    description = models.TextField(blank=True)
    file = models.FileField(upload_to='templates/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class TemplateField(models.Model):
    FIELD_TYPES = [
        ('text', 'Текст'),
        ('textarea', 'Длинный текст'),
        ('date', 'Дата'),
        ('number', 'Число'),
        ('select', 'Выбор из списка'),
    ]

    template = models.ForeignKey(Template, on_delete=models.CASCADE, related_name='fields')
    name = models.CharField(max_length=100)       # ключ-плейсхолдер: event_name
    label = models.CharField(max_length=255)      # человекочитаемый: "Название мероприятия"
    field_type = models.CharField(max_length=20, choices=FIELD_TYPES, default='text')
    required = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    options = models.JSONField(blank=True, null=True)  # для select: ["вариант1", "вариант2"]

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f'{self.template.name} → {self.label}'