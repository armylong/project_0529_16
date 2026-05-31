import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card, Descriptions, Tag, Progress, Spin, message } from 'antd'
import { constructionApi } from '../../services/api'
import type { ConstructionTask } from '../../types'

export default function ConstructionDetail() {
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [task, setTask] = useState<ConstructionTask | null>(null)

  useEffect(() => { if (id) fetchTask(Number(id)) }, [id])

  const fetchTask = async (taskId: number) => {
    setLoading(true)
    try {
      const response = await constructionApi.getDetail(taskId)
      setTask(response.data)
    } catch (error) {
      message.error('获取搭建任务详情失败')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = { pending: 'default', in_progress: 'processing', inspection: 'warning', completed: 'success', accepted: 'success', delayed: 'error', cancelled: 'default' }
    return colorMap[status] || 'default'
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><Spin size="large" /></div>
  if (!task) return <div>任务不存在</div>

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>{task.task_name}</h1>
      <Card title="任务信息" style={{ marginBottom: 24 }}>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="任务类型">{task.task_type_display}</Descriptions.Item>
          <Descriptions.Item label="展商">{task.exhibitor_name}</Descriptions.Item>
          <Descriptions.Item label="负责人">{task.constructor_name || '-'}</Descriptions.Item>
          <Descriptions.Item label="状态"><Tag color={getStatusColor(task.status)}>{task.status_display}</Tag></Descriptions.Item>
          <Descriptions.Item label="计划开始">{task.planned_start}</Descriptions.Item>
          <Descriptions.Item label="计划结束">{task.planned_end}</Descriptions.Item>
        </Descriptions>
      </Card>
      <Card title="进度">
        <Progress percent={task.progress} status="active" />
      </Card>
    </div>
  )
}
