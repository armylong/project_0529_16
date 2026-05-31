import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Descriptions, Tag, Progress, Spin, message, Button, Space, Modal, Form, Input, Select, Row, Col, Table, Timeline } from 'antd'
import { EditOutlined, ArrowRightOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { exhibitionApi } from '../../services/api'
import type { Exhibition } from '../../types'

interface ExhibitionPhase {
  id: number
  name: string
  description: string
  start_date: string
  end_date: string
  sort_order: number
}

export default function ExhibitionDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [exhibition, setExhibition] = useState<Exhibition | null>(null)
  const [phases, setPhases] = useState<ExhibitionPhase[]>([])
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [statusModalVisible, setStatusModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [statusForm] = Form.useForm()

  useEffect(() => {
    if (id) {
      fetchExhibition(Number(id))
    }
  }, [id])

  const fetchExhibition = async (exhibitionId: number) => {
    setLoading(true)
    try {
      const response = await exhibitionApi.getDetail(exhibitionId)
      setExhibition(response.data)
      setPhases(response.data.phases || [])
    } catch (error) {
      message.error('获取展会详情失败')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    if (exhibition) {
      form.setFieldsValue({
        name: exhibition.name,
        description: exhibition.description,
        max_booths: exhibition.max_booths,
      })
      setEditModalVisible(true)
    }
  }

  const handleUpdateExhibition = async () => {
    try {
      const values = await form.validateFields()
      if (exhibition) {
        await exhibitionApi.update(exhibition.id, values)
        message.success('更新成功')
        setEditModalVisible(false)
        fetchExhibition(exhibition.id)
      }
    } catch (error) {
      message.error('更新失败')
    }
  }

  const handleStatusChange = () => {
    if (exhibition) {
      statusForm.setFieldsValue({ status: exhibition.status })
      setStatusModalVisible(true)
    }
  }

  const handleUpdateStatus = async () => {
    try {
      const values = await statusForm.validateFields()
      if (exhibition) {
        await exhibitionApi.update(exhibition.id, { status: values.status })
        message.success('状态更新成功')
        setStatusModalVisible(false)
        fetchExhibition(exhibition.id)
      }
    } catch (error) {
      message.error('状态更新失败')
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      draft: 'default',
      published: 'blue',
      registration: 'green',
      ongoing: 'success',
      ended: 'default',
      cancelled: 'error',
    }
    return colorMap[status] || 'default'
  }

  const getNextStatus = (currentStatus: string): string[] => {
    const statusFlow: Record<string, string[]> = {
      draft: ['published'],
      published: ['registration'],
      registration: ['ongoing'],
      ongoing: ['ended'],
      ended: [],
      cancelled: [],
    }
    return statusFlow[currentStatus] || []
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!exhibition) {
    return <div>展会不存在</div>
  }

  const nextStatuses = getNextStatus(exhibition.status)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1>{exhibition.name}</h1>
        <Space>
          <Button icon={<EditOutlined />} onClick={handleEdit}>编辑</Button>
          {nextStatuses.length > 0 && (
            <Button type="primary" icon={<ArrowRightOutlined />} onClick={handleStatusChange}>
              变更状态
            </Button>
          )}
        </Space>
      </div>
      
      <Card title="基本信息" style={{ marginBottom: 24 }}>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="展会代码">{exhibition.code}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={getStatusColor(exhibition.status)}>
              {exhibition.status_display}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="地点">{exhibition.location}</Descriptions.Item>
          <Descriptions.Item label="展馆">{exhibition.venue}</Descriptions.Item>
          <Descriptions.Item label="开始日期">{exhibition.start_date}</Descriptions.Item>
          <Descriptions.Item label="结束日期">{exhibition.end_date}</Descriptions.Item>
          <Descriptions.Item label="搭建开始">{exhibition.setup_start_date}</Descriptions.Item>
          <Descriptions.Item label="搭建结束">{exhibition.setup_end_date}</Descriptions.Item>
          <Descriptions.Item label="撤展日期">{exhibition.teardown_date}</Descriptions.Item>
          <Descriptions.Item label="组织者">{exhibition.organizer_name}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="展会进度" style={{ marginBottom: 24 }}>
        <Progress percent={exhibition.progress_percentage} status="active" />
        <p style={{ marginTop: 16 }}>
          已报名展位: {exhibition.registered_booths} / {exhibition.max_booths}
        </p>
      </Card>

      {phases.length > 0 && (
        <Card title="展会阶段" style={{ marginBottom: 24 }}>
          <Table
            dataSource={phases}
            rowKey="id"
            pagination={false}
            columns={[
              { title: '阶段名称', dataIndex: 'name', key: 'name' },
              { title: '描述', dataIndex: 'description', key: 'description' },
              { title: '开始日期', dataIndex: 'start_date', key: 'start_date' },
              { title: '结束日期', dataIndex: 'end_date', key: 'end_date' },
              { title: '排序', dataIndex: 'sort_order', key: 'sort_order' },
            ]}
          />
        </Card>
      )}

      {exhibition.description && (
        <Card title="展会描述">
          <p>{exhibition.description}</p>
        </Card>
      )}

      <Modal
        title="编辑展会"
        open={editModalVisible}
        onOk={handleUpdateExhibition}
        onCancel={() => setEditModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="展会名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="max_booths" label="最大展位数" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="description" label="展会描述">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="变更展会状态"
        open={statusModalVisible}
        onOk={handleUpdateStatus}
        onCancel={() => setStatusModalVisible(false)}
      >
        <Form form={statusForm} layout="vertical">
          <Form.Item name="status" label="新状态" rules={[{ required: true }]}>
            <Select>
              {nextStatuses.map(status => (
                <Select.Option key={status} value={status}>
                  {status === 'published' && '已发布'}
                  {status === 'registration' && '报名中'}
                  {status === 'ongoing' && '进行中'}
                  {status === 'ended' && '已结束'}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
