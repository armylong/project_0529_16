import { useEffect, useState } from 'react'
import { Table, Button, Tag, Space, message, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { boothApi } from '../../services/api'
import type { Booth } from '../../types'

export default function BoothList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [booths, setBooths] = useState<Booth[]>([])

  useEffect(() => {
    fetchBooths()
  }, [])

  const fetchBooths = async () => {
    setLoading(true)
    try {
      const response = await boothApi.getList()
      setBooths(response.data.results || [])
    } catch (error) {
      message.error('获取展位列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await boothApi.delete(id)
      message.success('删除成功')
      fetchBooths()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      available: 'success',
      reserved: 'warning',
      occupied: 'blue',
      maintenance: 'default',
      disabled: 'error',
    }
    return colorMap[status] || 'default'
  }

  const columns = [
    { title: '展位号', dataIndex: 'booth_number', key: 'booth_number' },
    { title: '类型', dataIndex: 'booth_type_display', key: 'booth_type' },
    { title: '面积(㎡)', dataIndex: 'area', key: 'area' },
    { title: '楼层', dataIndex: 'floor', key: 'floor' },
    { title: '价格', dataIndex: 'base_price', key: 'base_price', render: (price: number) => `¥${price}` },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: Booth) => (
        <Tag color={getStatusColor(status)}>{record.status_display}</Tag>
      ),
    },
    { title: '展商', dataIndex: 'exhibitor_name', key: 'exhibitor_name', render: (name: string) => name || '-' },
    {
      title: '操作',
      key: 'action',
      render: (record: Booth) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} onClick={() => navigate(`/booths/${record.id}`)} />
          <Button type="text" icon={<EditOutlined />} onClick={() => navigate(`/booths/${record.id}`)} />
          <Popconfirm title="确认删除" onConfirm={() => handleDelete(record.id)} okText="确定" cancelText="取消">
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>展位管理</h1>
        <Button type="primary" icon={<PlusOutlined />}>新建展位</Button>
      </div>
      <Table columns={columns} dataSource={booths} rowKey="id" loading={loading} />
    </div>
  )
}
