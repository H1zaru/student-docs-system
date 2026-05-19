from rest_framework import serializers
from .models import Task


class TaskSerializer(serializers.ModelSerializer):
    assigned_to_name = serializers.SerializerMethodField()
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = (
            'id', 'title', 'description',
            'assigned_to', 'assigned_to_name',
            'created_by', 'created_by_name',
            'due_date', 'status', 'created_at'
        )
        read_only_fields = ('created_by', 'created_at')

    def get_assigned_to_name(self, obj):
        return f'{obj.assigned_to.first_name} {obj.assigned_to.last_name}'.strip() or obj.assigned_to.username

    def get_created_by_name(self, obj):
        return f'{obj.created_by.first_name} {obj.created_by.last_name}'.strip() or obj.created_by.username