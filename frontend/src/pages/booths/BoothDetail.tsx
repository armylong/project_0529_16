import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card, Descriptions, Tag, Spin, message } from 'antd'
import { boothApi } from '../../services/api'
import type { Booth } from '../../types'

export default function BoothDetail() {
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [booth, setBooth] = useState<Booth | null>(null)

  useEffect(() => {
    if (id) fetchBooth(Number(id))
  }, [id])

  const fetchBooth = async (boothId: number) => {
    setLoading(true)
    try {
      const response = await boothApi.getDetail(boothId)
      setBooth(response.data)
    } catch (error) {
      message.error('获取展位详情失败')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      available: 'success', reserved: 'warning', occupied: 'blue', maintenance: 'default', disabled: 'error',
    }
    return colorMap[status] || 'default'
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><Spin size="large" /></div>
  if (!booth) return <div>展位不存在</div>

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>展位 {booth.booth_number}</h1>
      <Card title="基本信息">
        <Descriptions bordered column={2}>
          <Descriptions.Item label="展位号">{booth.booth_number}</Descriptions.Item>
          <Descriptions.Item label="类型">{booth.booth_type_display}</Descriptions.Item>
          <Descriptions.Item label="面积">{booth.area} ㎡</Descriptions.Item>
          <Descriptions.Item label="楼层">{booth.floor}</Descriptions.Item>
          <Descriptions.Item label="价格">¥{booth.base_price}</Descriptions.Item>
          <Descriptions.Item label="状态"><Tag color={getStatusColor(booth.status)}>{booth.status_display}</Tag></Descriptions.Item>
          <Descriptions.Item label="供电">{booth.has_electricity ? '是' : '否'}</Descriptions.Item>
          <Descriptions.Item label="供水">{booth.has_water ? '是' : '否'}</Descriptions.Item>
          <Descriptions.Item label="网络">{booth.has_internet ? '是' : '否'}</Descriptions.Item>
          <Descriptions.Item label="空调">{booth.has_aircon ? '是' : '否'}</Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  )
}
