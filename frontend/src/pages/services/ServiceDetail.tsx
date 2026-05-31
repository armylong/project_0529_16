import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card, Descriptions, Tag, Spin, message } from 'antd'
import { serviceApi } from '../../services/api'
import type { ServiceApplication } from '../../types'

export default function ServiceDetail() {
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [service, setService] = useState<ServiceApplication | null>(null)

  useEffect(() => { if (id) fetchService(Number(id)) }, [id])

  const fetchService = async (serviceId: number) => {
    setLoading(true)
    try {
      const response = await serviceApi.getDetail(serviceId)
      setService(response.data)
    } catch (error) {
      message.error('获取服务详情失败')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = { pending: 'warning', approved: 'success', rejected: 'error', processing: 'processing', completed: 'success', cancelled: 'default' }
    return colorMap[status] || 'default'
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><Spin size="large" /></div>
  if (!service) return <div>服务不存在</div>

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>{service.title}</h1>
      <Card title="服务信息">
        <Descriptions bordered column={2}>
          <Descriptions.Item label="服务类型">{service.category_name}</Descriptions.Item>
          <Descriptions.Item label="展商">{service.exhibitor_name}</Descriptions.Item>
          <Descriptions.Item label="数量">{service.quantity}</Descriptions.Item>
          <Descriptions.Item label="单价">¥{service.unit_price}</Descriptions.Item>
          <Descriptions.Item label="总价">¥{service.total_price}</Descriptions.Item>
          <Descriptions.Item label="状态"><Tag color={getStatusColor(service.status)}>{service.status_display}</Tag></Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  )
}
