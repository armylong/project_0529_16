import { useEffect, useState } from 'react'
import { Table, Button, Tag, Space, message, Modal, Form, Input, Select, Row, Col, Card } from 'antd'
import { PlusOutlined, EyeOutlined, SearchOutlined, CheckOutlined, UserOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { issueApi, exhibitionApi, exhibitorApi } from '../../services/api'
import type { OnSiteIssue, Exhibition, Exhibitor } from '../../types'

export default function IssueList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [issues, setIssues] = useState<OnSiteIssue[]>([])
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([])
  const [exhibitors, setExhibitors] = useState<Exhibitor[]>([])
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [modalVisible, setModalVisible] = useState(false)
  const [assignModalVisible, setAssignModalVisible] = useState(false)
  const [resolveModalVisible, setResolveModalVisible] = useState(false)
  const [currentIssue, setCurrentIssue] = useState<OnSiteIssue | null>(null)
  const [form] = Form.useForm()
  const [assignForm] = Form.useForm()
  const [resolveForm] = Form.useForm()
  const [searchParams, setSearchParams] = useState({ search: '', status: '', priority: '' })

  useEffect(() => {
    fetchExhibitions()
    fetchExhibitors()
    fetchIssues()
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

  const fetchIssues = async () => {
    setLoading(true)
    try {
      const params: any = { page: currentPage, page_size: pageSize }
      if (searchParams.search) params.search = searchParams.search
      if (searchParams.status) params.status = searchParams.status
      if (searchParams.priority) params.priority = searchParams.priority
      const response = await issueApi.getList(params)
      setIssues(response.data.results || [])
      setTotal(response.data.count || 0)
    } catch (error) {
      message.error('获取问题列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    form.resetFields()
    form.setFieldsValue({ priority: 'medium' })
    setModalVisible(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      await issueApi.create(values)
      message.success('创建成功')
      setModalVisible(false)
      fetchIssues()
    } catch (error: any) {
      message.error(error.response?.data?.detail || '创建失败')
    }
  }

  const handleAssign = (record: OnSiteIssue) => {
    setCurrentIssue(record)
    assignForm.resetFields()
    setAssignModalVisible(true)
  }

  const handleAssignSubmit = async () => {
    try {
      const values = await assignForm.validateFields()
      if (currentIssue) {
        await issueApi.assign(currentIssue.id, values)
        message.success('分配成功')
        setAssignModalVisible(false)
        fetchIssues()
      }
    } catch (error) {
      message.error('分配失败')
    }
  }

  const handleResolve = (record: OnSiteIssue) => {
    setCurrentIssue(record)
    resolveForm.resetFields()
    setResolveModalVisible(true)
  }

  const handleResolveSubmit = async () => {
    try {
      const values = await resolveForm.validateFields()
      if (currentIssue) {
        await issueApi.resolve(currentIssue.id, values)
        message.success('解决成功')
        setResolveModalVisible(false)
        fetchIssues()
      }
    } catch (error) {
      message.error('解决失败')
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'warning', assigned: 'processing', in_progress: 'processing', resolved: 'success', closed: 'default',
    }
    return colorMap[status] || 'default'
  }

  const getPriorityColor = (priority: string) => {
    const colorMap: Record<string, string> = { high: 'red', medium: 'orange', low: 'green' }
    return colorMap[priority] || 'default'
  }

  const columns = [
    { title: '问题标题', dataIndex: 'title', key: 'title', width: 200 },
    { title: '展商', dataIndex: 'exhibitor_name', key: 'exhibitor', width: 150 },
    { title: '问题类型', dataIndex: 'issue_type', key: 'issue_type', width: 100, render: (type: string, record: OnSiteIssue) => record.issue_type_display },
    { title: '优先级', dataIndex: 'priority', key: 'priority', width: 80, render: (priority: string, record: OnSiteIssue) => (
      <Tag color={getPriorityColor(priority)}>{record.priority_display}</Tag>
    )},
    { title: '负责人', dataIndex: 'assigned_to_name', key: 'assigned_to', width: 100, render: (name: string) => name || '-' },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (status: string, record: OnSiteIssue) => (
      <Tag color={getStatusColor(status)}>{record.status_display}</Tag>
    )},
    { title: '操作', key: 'action', width: 200, render: (record: OnSiteIssue) => (
      <Space>
        <Button type="text" icon={<EyeOutlined />} onClick={() => navigate(`/issues/${record.id}`)} />
        {record.status === 'pending' && (
          <Button type="text" icon={<UserOutlined />} style={{ color: '#1890ff' }} onClick={() => handleAssign(record)}>分配</Button>
        )}
        {record.status === 'assigned' && (
          <Button type="text" icon={<CheckOutlined />} style={{ color: '#52c41a' }} onClick={() => handleResolve(record)}>解决</Button>
        )}
      </Space>
    )},
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>现场问题</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新建问题</Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={5}>
            <Input placeholder="搜索问题标题" prefix={<SearchOutlined />} value={searchParams.search}
              onChange={(e) => setSearchParams({ ...searchParams, search: e.target.value })} onPressEnter={() => { setCurrentPage(1); fetchIssues() }} />
          </Col>
          <Col span={4}>
            <Select placeholder="选择状态" allowClear style={{ width: '100%' }} value={searchParams.status || undefined}
              onChange={(value) => setSearchParams({ ...searchParams, status: value || '' })}
              options={[
                { label: '待处理', value: 'pending' },
                { label: '已分配', value: 'assigned' },
                { label: '处理中', value: 'in_progress' },
                { label: '已解决', value: 'resolved' },
                { label: '已关闭', value: 'closed' },
              ]} />
          </Col>
          <Col span={4}>
            <Select placeholder="选择优先级" allowClear style={{ width: '100%' }} value={searchParams.priority || undefined}
              onChange={(value) => setSearchParams({ ...searchParams, priority: value || '' })}
              options={[
                { label: '高', value: 'high' },
                { label: '中', value: 'medium' },
                { label: '低', value: 'low' },
              ]} />
          </Col>
          <Col span={4}>
            <Space>
              <Button type="primary" onClick={() => { setCurrentPage(1); fetchIssues() }}>搜索</Button>
              <Button onClick={() => { setSearchParams({ search: '', status: '', priority: '' }); setCurrentPage(1); setTimeout(() => fetchIssues(), 0) }}>重置</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table columns={columns} dataSource={issues} rowKey="id" loading={loading} scroll={{ x: 1200 }}
        pagination={{ current: currentPage, pageSize, total, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共 ${total} 条`,
          onChange: (page, size) => { setCurrentPage(page); setPageSize(size) } }} />

      <Modal title="新建问题" open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={600} destroyOnClose>
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="exhibition" label="所属展会" rules={[{ required: true }]}>
                <Select placeholder="请选择展会" options={exhibitions.map(e => ({ label: e.name, value: e.id }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="exhibitor" label="展商" rules={[{ required: true }]}>
                <Select placeholder="请选择展商" options={exhibitors.map(e => ({ label: e.company_name, value: e.id }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="title" label="问题标题" rules={[{ required: true }]}>
            <Input placeholder="请输入问题标题" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="issue_type" label="问题类型" rules={[{ required: true }]}>
                <Select options={[
                  { label: '设施问题', value: 'facility' },
                  { label: '安全问题', value: 'safety' },
                  { label: '服务问题', value: 'service' },
                  { label: '投诉', value: 'complaint' },
                  { label: '其他', value: 'other' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="priority" label="优先级" rules={[{ required: true }]}>
                <Select options={[
                  { label: '高', value: 'high' },
                  { label: '中', value: 'medium' },
                  { label: '低', value: 'low' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="location" label="问题位置">
            <Input placeholder="请输入问题位置" />
          </Form.Item>
          <Form.Item name="description" label="问题描述" rules={[{ required: true }]}>
            <Input.TextArea rows={4} placeholder="请详细描述问题" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="分配问题" open={assignModalVisible} onOk={handleAssignSubmit} onCancel={() => setAssignModalVisible(false)}>
        {currentIssue && (
          <div style={{ marginBottom: 16 }}>
            <p><strong>问题标题：</strong>{currentIssue.title}</p>
            <p><strong>优先级：</strong>{currentIssue.priority_display}</p>
          </div>
        )}
        <Form form={assignForm} layout="vertical">
          <Form.Item name="assigned_to" label="负责人" rules={[{ required: true }]}>
            <Input placeholder="请输入负责人姓名" />
          </Form.Item>
          <Form.Item name="notes" label="备注">
            <Input.TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="解决问题" open={resolveModalVisible} onOk={handleResolveSubmit} onCancel={() => setResolveModalVisible(false)}>
        {currentIssue && (
          <div style={{ marginBottom: 16 }}>
            <p><strong>问题标题：</strong>{currentIssue.title}</p>
            <p><strong>负责人：</strong>{currentIssue.assigned_to_name}</p>
          </div>
        )}
        <Form form={resolveForm} layout="vertical">
          <Form.Item name="resolution" label="解决方案" rules={[{ required: true }]}>
            <Input.TextArea rows={4} placeholder="请输入解决方案" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
