from rest_framework import serializers
from .models import ConstructionTask, ConstructionMaterial, ConstructionSchedule


class ConstructionMaterialSerializer(serializers.ModelSerializer):
    """搭建材料序列化器"""
    total_price = serializers.SerializerMethodField()
    
    class Meta:
        model = ConstructionMaterial
        fields = [
            'id', 'name', 'specification', 'quantity', 'unit',
            'unit_price', 'total_price', 'supplier',
            'is_delivered', 'delivery_time'
        ]
    
    def get_total_price(self, obj):
        return float(obj.total_price)


class ConstructionScheduleSerializer(serializers.ModelSerializer):
    """搭建进度序列化器"""
    reporter_name = serializers.CharField(source='reporter.username', read_only=True)
    
    class Meta:
        model = ConstructionSchedule
        fields = [
            'id', 'date', 'description', 'progress',
            'worker_count', 'issues', 'reporter_name', 'created_at'
        ]


class ConstructionTaskListSerializer(serializers.ModelSerializer):
    """搭建任务列表序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    task_type_display = serializers.CharField(source='get_task_type_display', read_only=True)
    exhibitor_name = serializers.CharField(source='exhibitor.company_name', read_only=True)
    constructor_name = serializers.CharField(source='constructor.username', read_only=True)
    is_overdue = serializers.SerializerMethodField()
    
    class Meta:
        model = ConstructionTask
        fields = [
            'id', 'task_name', 'task_type', 'task_type_display',
            'exhibitor_name', 'constructor_name',
            'planned_start', 'planned_end', 'actual_start', 'actual_end',
            'status', 'status_display', 'progress',
            'is_overdue', 'created_at'
        ]
    
    def get_is_overdue(self, obj):
        return obj.is_overdue()


class ConstructionTaskDetailSerializer(serializers.ModelSerializer):
    """搭建任务详情序列化器"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    task_type_display = serializers.CharField(source='get_task_type_display', read_only=True)
    exhibitor_name = serializers.CharField(source='exhibitor.company_name', read_only=True)
    constructor_name = serializers.CharField(source='constructor.username', read_only=True)
    inspector_name = serializers.CharField(source='inspector.username', read_only=True)
    materials = ConstructionMaterialSerializer(many=True, read_only=True)
    schedules = ConstructionScheduleSerializer(many=True, read_only=True)
    is_overdue = serializers.SerializerMethodField()
    delay_days = serializers.SerializerMethodField()
    
    class Meta:
        model = ConstructionTask
        fields = [
            'id', 'exhibition', 'exhibitor', 'exhibitor_name',
            'task_name', 'task_type', 'task_type_display',
            'description', 'planned_start', 'planned_end',
            'actual_start', 'actual_end', 'status', 'status_display',
            'progress', 'constructor', 'constructor_name',
            'inspector', 'inspector_name', 'inspection_time',
            'inspection_comment', 'design_file', 'completion_photo',
            'materials', 'schedules', 'is_overdue', 'delay_days',
            'created_at', 'updated_at'
        ]
    
    def get_is_overdue(self, obj):
        return obj.is_overdue()
    
    def get_delay_days(self, obj):
        return obj.get_delay_days()


class ConstructionTaskCreateUpdateSerializer(serializers.ModelSerializer):
    """搭建任务创建/更新序列化器"""
    
    class Meta:
        model = ConstructionTask
        fields = [
            'id', 'exhibition', 'exhibitor', 'task_name', 'task_type',
            'description', 'planned_start', 'planned_end',
            'constructor', 'design_file'
        ]


class ConstructionTaskProgressSerializer(serializers.ModelSerializer):
    """搭建任务进度更新序列化器"""
    
    class Meta:
        model = ConstructionTask
        fields = ['status', 'progress', 'actual_start', 'actual_end']


class ConstructionTaskInspectionSerializer(serializers.ModelSerializer):
    """搭建任务验收序列化器"""
    
    class Meta:
        model = ConstructionTask
        fields = ['status', 'inspector', 'inspection_time', 'inspection_comment', 'completion_photo']


class ConstructionDashboardSerializer(serializers.Serializer):
    """搭建仪表盘序列化器"""
    total_tasks = serializers.IntegerField()
    pending_tasks = serializers.IntegerField()
    in_progress_tasks = serializers.IntegerField()
    inspection_tasks = serializers.IntegerField()
    completed_tasks = serializers.IntegerField()
    overdue_tasks = serializers.IntegerField()
    completion_rate = serializers.FloatField()
