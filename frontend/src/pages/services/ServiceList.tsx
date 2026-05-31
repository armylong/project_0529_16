import { useEffect, useState } from 'react'
import { Table, Button, Tag, Space, message, Modal, Form, Input, Select, Row, Col, Card, InputNumber } from 'antd'
import { PlusOutlined, EyeOutlined, SearchOutlined, CheckOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { serviceApi, exhibitionApi, exhibitorApi } from '../../services/api'
import type { ServiceApplication, Exhibition, Exhibitor } from '../../types'

export default function ServiceList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [services, setServices] = useState<ServiceApplication[]>([])
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([])
  const [exhibitors, setExhibitors] = useState<Exhibitor[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [modalVisible, setModalVisible] = useState(false)
  const [auditModalVisible, setAuditModalVisible] = useState(false)
  const [currentService, setCurrentService] = useState<ServiceApplication | null>(null)
  const [form] = Form.useForm()
  const [auditForm] = Form.useForm()
  const [searchParams, setSearchParams] = useState({ search: '', status: '' })

  useEffect(() => {
    fetchExhibitions()
    fetchExhibitors()
    fetchCategories()
    fetchServices()
  }, [currentPage, pageSize])

  const fetchExhibitions = async () => {
    try {
      const response = await exhibitionApi.getList({ page_size: 100 })
      setExhibitions(response.data.results || [])
    } catch (error) {}
  }

  const fetchExhibitors = async () => {
    try {
      const response = await exhibitorApi.getList({ page_size: 100 })
      setExhibitors(response.data.results || [])
    } catch (error) {}
  }

  const fetchCategories = async () => {
    try {
      const response = await serviceApi.getCategories()
      setCategories(response.data || [])
    } catch (error) {}
  }

  const fetchServices = async () => {
    setLoading(true)
    try {
      const params: any = { page: currentPage, page_size: pageSize }
      if (searchParams.search) params.search = searchParams.search
      if (searchParams.status) params.status = searchParams.status
      const response = await serviceApi.getList(params)
      setServices(response.data.results || [])
      setTotal(response.data.count || 0)
    } catch (error) {
      message.error('获取服务列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    form.resetFields()
    form.setFieldsValue({ quantity: 1 })
    setModalVisible(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      await serviceApi.create(values)
      message.success('创建成功')
      setModalVisible(false)
      fetchServices()
    } catch (error: any) {
      message.error(error.response?.data?.detail || '创建失败')
    }
  }

  const handleAudit = (record: ServiceApplication) => {
    setCurrentService(record)
    auditForm.resetFields()
    setAuditModalVisible(true)
  }

  const handleAuditSubmit = async () => {
    try {
      const values = await auditForm.validateFields()
      if (currentService) {
        await serviceApi.audit(currentService.id, values)
        message.success('审核成功')
        setAuditModalVisible(false)
        fetchServices()
      }
    } catch (error) {
      message.error('审核失败')
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'warning', approved: 'success', rejected: 'error', processing: 'processing', completed: 'success', cancelled: 'default',
    }
    return colorMap[status] || 'default'
  }

  const columns = [
    { title: '服务标题', dataIndex: 'title', key: 'title', width: 200 },
    { title: '服务类型', dataIndex: 'category_name', key: 'category', width: 120 },
    { title: '展商', dataIndex: 'exhibitor_name', key: 'exhibitor', width: 150 },
    { title: '数量', dataIndex: 'quantity', key: 'quantity', width: 80 },
    { title: '总价', dataIndex: 'total_price', key: 'total_price', width: 100, render: (price: number) => `¥${price}` },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (status: string, record: ServiceApplication) => <Tag color={getStatusColor(status)}>{record.status_display}</Tag> },
    { title: '操作', key: 'action', width: 150, render: (record: ServiceApplication) => (
      <Space>
        <Button type="text" icon={<EyeOutlined />} onClick={() => navigate(`/services/${record.id}`)} />
        {record.status === 'pending' && (
          <Button type="text" icon={<CheckOutlined />} style={{ color: '#52c41a' }} onClick={() => handleAudit(record)} />
        )}
      </Space>
    )},
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>服务申请</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新建申请</Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={6}>
            <Input placeholder="搜索服务标题" prefix={<SearchOutlined />} value={searchParams.search}
              onChange={(e) => setSearchParams({ ...searchParams, search: e.target.value })} onPressEnter={() => { setCurrentPage(1); fetchServices() }} />
          </Col>
          <Col span={4}>
            <Select placeholder="选择状态" allowClear style={{ width: '100%' }} value={searchParams.status || undefined}
              onChange={(value) => setSearchParams({ ...searchParams, status: value || '' })}
              options={[
                { label: '待审核', value: 'pending' },
                { label: '已批准', value: 'approved' },
                { label: '处理中', value: 'processing' },
                { label: '已完成', value: 'completed' },
                { label: '已拒绝', value: 'rejected' },
              ]} />
          </Col>
          <Col span={4}>
            <Space>
              <Button type="primary" onClick={() => { setCurrentPage(1); fetchServices() }}>搜索</Button>
              <Button onClick={() => { setSearchParams({ search: '', status: '' }); setCurrentPage(1); setTimeout(() => fetchServices(), 0) }}>重置</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table columns={columns} dataSource={services} rowKey="id" loading={loading} scroll={{ x: 1000 }}
        pagination={{ current: currentPage, pageSize, total, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共 ${total} 条`,
          onChange: (page, size) => { setCurrentPage(page); setPageSize(size) } }} />

      <Modal title="新建服务申请" open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={600} destroyOnClose>
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="exhibition" label="所属展会" rules={[{ required: true }]}>
                <Select placeholder="请选择展会" options={exhibitions.map(e => ({ label: e.name, value: e.id }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="exhibitor" label="申请展商" rules={[{ required: true }]}>
                <Select placeholder="请选择展商" options={exhibitors.map(e => ({ label: e.company_name, value: e.id }))} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="category" label="服务类型" rules={[{ required: true }]}>
                <Select placeholder="请选择服务类型" options={categories.map(c => ({ label: c.name, value: c.id }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="quantity" label="数量" rules={[{ required: true }]}>
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="title" label="申请标题" rules={[{ required: true }]}>
            <Input placeholder="请输入申请标题" />
          </Form.Item>
          <Form.Item name="description" label="申请说明">
            <Input.TextArea rows={3} placeholder="请输入申请说明" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="审核服务申请" open={auditModalVisible} onOk={handleAuditSubmit} onCancel={() => setAuditModalVisible(false)}>
        {currentService && (
          <div style={{ marginBottom: 16 }}>
            <p><strong>服务标题：</strong>{currentService.title}</p>
            <p><strong>申请展商：</strong>{currentService.exhibitor_name}</p>
            <p><strong>总价：</strong>¥{currentService.total_price}</p>
          </div>
        )}
        <Form form={auditForm} layout="vertical">
          <Form.Item name="status" label="审核结果" rules={[{ required: true }]}>
            <Select options={[
              { label: '批准', value: 'approved' },
              { label: '拒绝', value: 'rejected' },
            ]} />
          </Form.Item>
          <Form.Item name="handler_comment" label="处理意见">
            <Input.TextArea rows={3} placeholder="请输入处理意见" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
