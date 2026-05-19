from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Task
from .serializers import TaskSerializer


class TaskViewSet(viewsets.ModelViewSet):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = TaskSerializer

    def get_queryset(self):
        user = self.request.user
        # chairman и admin видят все задачи, member — только свои
        if user.role in ('admin', 'chairman'):
            return Task.objects.all().order_by('due_date')
        return Task.objects.filter(assigned_to=user).order_by('due_date')

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        task = self.get_object()
        new_status = request.data.get('status')
        allowed = [s[0] for s in Task.STATUS_CHOICES]
        if new_status not in allowed:
            return Response({'error': 'Недопустимый статус'}, status=status.HTTP_400_BAD_REQUEST)
        # Исполнитель может менять только свои задачи
        if request.user.role == 'member' and task.assigned_to != request.user:
            return Response({'error': 'Нет доступа'}, status=status.HTTP_403_FORBIDDEN)
        task.status = new_status
        task.save()
        return Response(TaskSerializer(task).data)