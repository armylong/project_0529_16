import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card, Descriptions, Tag, Spin, message } from 'antd'
import { documentApi } from '../../services/api'
import type { Document } from '../../types'

export default function DocumentDetail() {
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [document, setDocument] = useState<Document | null>(null)

  useEffect(() => { if (id) fetchDocument(Number(id)) }, [id])

  const fetchDocument = async (docId: number) => {
    setLoading(true)
    try {
      const response = await documentApi.getDetail(docId)
      setDocument(response.data)
    } catch (error) {
      message.error('获取资料详情失败')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = { draft: 'default', submitted: 'processing', under_review: 'warning', approved: 'success', rejected: 'error', expired: 'default' }
    return colorMap[status] || 'default'
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><Spin size="large" /></div>
  if (!document) return <div>资料不存在</div>

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>{document.title}</h1>
      <Card title="资料信息">
        <Descriptions bordered column={2}>
          <Descriptions.Item label="展商">{document.exhibitor_name}</Descriptions.Item>
          <Descriptions.Item label="模板">{document.template_name || '-'}</Descriptions.Item>
          <Descriptions.Item label="文件类型">{document.file_type}</Descriptions.Item>
          <Descriptions.Item label="文件大小">{(document.file_size / 1024).toFixed(2)} KB</Descriptions.Item>
          <Descriptions.Item label="版本">{document.version}</Descriptions.Item>
          <Descriptions.Item label="状态"><Tag color={getStatusColor(document.status)}>{document.status_display}</Tag></Descriptions.Item>
          <Descriptions.Item label="提交时间">{document.submitted_at || '-'}</Descriptions.Item>
          <Descriptions.Item label="审核人">{document.reviewer_name || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  )
}
