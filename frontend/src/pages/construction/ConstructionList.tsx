import { useEffect, useState } from 'react'
import { Table, Button, Tag, Space, message, Modal, Form, Input, Select, Row, Col, Card, DatePicker, InputNumber, Progress } from 'antd'
import { PlusOutlined, EyeOutlined, SearchOutlined, CheckOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { constructionApi, exhibitionApi, exhibitorApi } from '../../services/api'
import type { ConstructionTask, Exhibition, Exhibitor } from '../../types'
import dayjs from 'dayjs'

export default function ConstructionList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [tasks, setTasks] = useState<ConstructionTask[]>([])
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([])
  const [exhibitors, setExhibitors] = useState<Exhibitor[]>([])
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [modalVisible, setModalVisible] = useState(false)
  const [progressModalVisible, setProgressModalVisible] = useState(false)
  const [currentTask, setCurrentTask] = useState<ConstructionTask | null>(null)
  const [form] = Form.useForm()
  const [progressForm] = Form.useForm()
  const [searchParams, setSearchParams] = useState({ search: '', status: '' })

  useEffect(() => {
    fetchExhibitions()
    fetchExhibitors()
    fetchTasks()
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

  const fetchTasks = async () => {
    setLoading(true)
    try {
      const params: any = { page: currentPage, page_size: pageSize }
      if (searchParams.search) params.search = searchParams.search
      if (searchParams.status) params.status = searchParams.status
      const response = await constructionApi.getList(params)
      setTasks(response.data.results || [])
      setTotal(response.data.count || 0)
    } catch (error) {
      message.error('获取搭建任务列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    form.resetFields()
    form.setFieldsValue({ priority: 'medium', progress: 0 })
    setModalVisible(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const data = {
        ...values,
        planned_start_date: values.planned_start_date?.format('YYYY-MM-DD'),
        planned_end_date: values.planned_end_date?.format('YYYY-MM-DD'),
      }
      await constructionApi.create(data)
      message.success('创建成功')
      setModalVisible(false)
      fetchTasks()
    } catch (error: any) {
      message.error(error.response?.data?.detail || '创建失败')
    }
  }

  const handleUpdateProgress = (record: ConstructionTask) => {
    setCurrentTask(record)
    progressForm.resetFields()
    progressForm.setFieldsValue({ progress: record.progress, status: record.status })
    setProgressModalVisible(true)
  }

  const handleProgressSubmit = async () => {
    try {
      const values = await progressForm.validateFields()
      if (currentTask) {
        await constructionApi.updateProgress(currentTask.id, values)
        message.success('更新成功')
        setProgressModalVisible(false)
        fetchTasks()
      }
    } catch (error) {
      message.error('更新失败')
    }
  }

  const handleAccept = async (record: ConstructionTask) => {
    try {
      await constructionApi.accept(record.id)
      message.success('验收通过')
      fetchTasks()
    } catch (error) {
      message.error('验收失败')
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'default', in_progress: 'processing', completed: 'success', accepted: 'success', rejected: 'error',
    }
    return colorMap[status] || 'default'
  }

  const getPriorityColor = (priority: string) => {
    const colorMap: Record<string, string> = { high: 'red', medium: 'orange', low: 'green' }
    return colorMap[priority] || 'default'
  }

  const columns = [
    { title: '任务名称', dataIndex: 'task_name', key: 'task_name', width: 200 },
    { title: '展商', dataIndex: 'exhibitor_name', key: 'exhibitor', width: 150 },
    { title: '承包商', dataIndex: 'contractor_name', key: 'contractor', width: 120 },
    { title: '优先级', dataIndex: 'priority', key: 'priority', width: 80, render: (priority: string, record: ConstructionTask) => (
      <Tag color={getPriorityColor(priority)}>{record.priority_display}</Tag>
    )},
    { title: '进度', dataIndex: 'progress', key: 'progress', width: 150, render: (progress: number) => (
      <Progress percent={progress} size="small" />
    )},
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (status: string, record: ConstructionTask) => (
      <Tag color={getStatusColor(status)}>{record.status_display}</Tag>
    )},
    { title: '操作', key: 'action', width: 180, render: (record: ConstructionTask) => (
      <Space>
        <Button type="text" icon={<EyeOutlined />} onClick={() => navigate(`/construction/${record.id}`)} />
        {record.status === 'in_progress' && (
          <Button type="text" icon={<CheckOutlined />} style={{ color: '#1890ff' }} onClick={() => handleUpdateProgress(record)}>更新</Button>
        )}
        {record.status === 'completed' && (
          <Button type="text" icon={<CheckOutlined />} style={{ color: '#52c41a' }} onClick={() => handleAccept(record)}>验收</Button>
        )}
      </Space>
    )},
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>搭建任务</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新建任务</Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={6}>
            <Input placeholder="搜索任务名称" prefix={<SearchOutlined />} value={searchParams.search}
              onChange={(e) => setSearchParams({ ...searchParams, search: e.target.value })} onPressEnter={() => { setCurrentPage(1); fetchTasks() }} />
          </Col>
          <Col span={4}>
            <Select placeholder="选择状态" allowClear style={{ width: '100%' }} value={searchParams.status || undefined}
              onChange={(value) => setSearchParams({ ...searchParams, status: value || '' })}
              options={[
                { label: '待开始', value: 'pending' },
                { label: '进行中', value: 'in_progress' },
                { label: '已完成', value: 'completed' },
                { label: '已验收', value: 'accepted' },
                { label: '已拒绝', value: 'rejected' },
              ]} />
          </Col>
          <Col span={4}>
            <Space>
              <Button type="primary" onClick={() => { setCurrentPage(1); fetchTasks() }}>搜索</Button>
              <Button onClick={() => { setSearchParams({ search: '', status: '' }); setCurrentPage(1); setTimeout(() => fetchTasks(), 0) }}>重置</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table columns={columns} dataSource={tasks} rowKey="id" loading={loading} scroll={{ x: 1200 }}
        pagination={{ current: currentPage, pageSize, total, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共 ${total} 条`,
          onChange: (page, size) => { setCurrentPage(page); setPageSize(size) } }} />

      <Modal title="新建搭建任务" open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={700} destroyOnClose>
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
          <Form.Item name="task_name" label="任务名称" rules={[{ required: true }]}>
            <Input placeholder="请输入任务名称" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="task_type" label="任务类型" rules={[{ required: true }]}>
                <Select options={[
                  { label: '展台搭建', value: 'booth_setup' },
                  { label: '设备安装', value: 'equipment_install' },
                  { label: '装饰布置', value: 'decoration' },
                  { label: '电气安装', value: 'electrical' },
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
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="planned_start_date" label="计划开始日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="planned_end_date" label="计划结束日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="contractor_name" label="承包商名称">
            <Input placeholder="请输入承包商名称" />
          </Form.Item>
          <Form.Item name="contractor_contact" label="承包商联系方式">
            <Input placeholder="请输入承包商联系方式" />
          </Form.Item>
          <Form.Item name="description" label="任务描述">
            <Input.TextArea rows={3} placeholder="请输入任务描述" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="更新进度" open={progressModalVisible} onOk={handleProgressSubmit} onCancel={() => setProgressModalVisible(false)}>
        {currentTask && (
          <div style={{ marginBottom: 16 }}>
            <p><strong>任务名称：</strong>{currentTask.task_name}</p>
            <p><strong>展商：</strong>{currentTask.exhibitor_name}</p>
          </div>
        )}
        <Form form={progressForm} layout="vertical">
          <Form.Item name="progress" label="完成进度(%)" rules={[{ required: true }]}>
            <InputNumber min={0} max={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="任务状态" rules={[{ required: true }]}>
            <Select options={[
              { label: '进行中', value: 'in_progress' },
              { label: '已完成', value: 'completed' },
            ]} />
          </Form.Item>
          <Form.Item name="actual_end_date" label="实际完成日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="remarks" label="备注">
            <Input.TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
