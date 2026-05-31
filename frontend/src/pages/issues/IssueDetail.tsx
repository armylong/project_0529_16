import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card, Descriptions, Tag, Spin, message } from 'antd'
import { issueApi } from '../../services/api'
import type { Issue } from '../../types'

export default function IssueDetail() {
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [issue, setIssue] = useState<Issue | null>(null)

  useEffect(() => { if (id) fetchIssue(Number(id)) }, [id])

  const fetchIssue = async (issueId: number) => {
    setLoading(true)
    try {
      const response = await issueApi.getDetail(issueId)
      setIssue(response.data)
    } catch (error) {
      message.error('获取问题详情失败')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = { reported: 'default', confirmed: 'processing', assigned: 'warning', processing: 'processing', resolved: 'success', closed: 'success', reopened: 'error' }
    return colorMap[status] || 'default'
  }

  const getPriorityColor = (priority: string) => {
    const colorMap: Record<string, string> = { low: 'default', medium: 'blue', high: 'orange', urgent: 'red' }
    return colorMap[priority] || 'default'
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><Spin size="large" /></div>
  if (!issue) return <div>问题不存在</div>

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>{issue.title}</h1>
      <Card title="问题信息">
        <Descriptions bordered column={2}>
          <Descriptions.Item label="问题类型">{issue.issue_type_display}</Descriptions.Item>
          <Descriptions.Item label="优先级"><Tag color={getPriorityColor(issue.priority)}>{issue.priority_display}</Tag></Descriptions.Item>
          <Descriptions.Item label="位置">{issue.location || '-'}</Descriptions.Item>
          <Descriptions.Item label="状态"><Tag color={getStatusColor(issue.status)}>{issue.status_display}</Tag></Descriptions.Item>
          <Descriptions.Item label="上报人">{issue.reporter_name}</Descriptions.Item>
          <Descriptions.Item label="处理人">{issue.assignee_name || '-'}</Descriptions.Item>
          <Descriptions.Item label="展商">{issue.exhibitor_name || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  )
}
