import { useEffect, useState } from 'react'
import { Table, Button, Tag, Space, message, Popconfirm, Modal, Form, Input, Select, DatePicker, InputNumber, Row, Col, Card } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { exhibitionApi } from '../../services/api'
import type { Exhibition } from '../../types'

const { RangePicker } = DatePicker

export default function ExhibitionList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([])
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingExhibition, setEditingExhibition] = useState<Exhibition | null>(null)
  const [form] = Form.useForm()
  const [searchParams, setSearchParams] = useState({
    search: '',
    status: '',
  })

  useEffect(() => {
    fetchExhibitions()
  }, [currentPage, pageSize])

  const fetchExhibitions = async () => {
    setLoading(true)
    try {
      const params: any = {
        page: currentPage,
        page_size: pageSize,
      }
      if (searchParams.search) params.search = searchParams.search
      if (searchParams.status) params.status = searchParams.status
      
      const response = await exhibitionApi.getList(params)
      setExhibitions(response.data.results || [])
      setTotal(response.data.count || 0)
    } catch (error) {
      message.error('获取展会列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setCurrentPage(1)
    fetchExhibitions()
  }

  const handleReset = () => {
    setSearchParams({ search: '', status: '' })
    setCurrentPage(1)
    setTimeout(() => fetchExhibitions(), 0)
  }

  const handleDelete = async (id: number) => {
    try {
      await exhibitionApi.delete(id)
      message.success('删除成功')
      fetchExhibitions()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleCreate = () => {
    setEditingExhibition(null)
    form.resetFields()
    form.setFieldsValue({
      status: 'draft',
      max_booths: 100,
    })
    setModalVisible(true)
  }

  const handleEdit = (record: Exhibition) => {
    setEditingExhibition(record)
    form.setFieldsValue({
      ...record,
      date_range: [dayjs(record.start_date), dayjs(record.end_date)],
      setup_date_range: [dayjs(record.setup_start_date), dayjs(record.setup_end_date)],
      teardown_date: dayjs(record.teardown_date),
    })
    setModalVisible(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const data = {
        name: values.name,
        code: values.code,
        description: values.description,
        location: values.location,
        venue: values.venue,
        start_date: values.date_range[0].format('YYYY-MM-DD'),
        end_date: values.date_range[1].format('YYYY-MM-DD'),
        setup_start_date: values.setup_date_range[0].format('YYYY-MM-DD'),
        setup_end_date: values.setup_date_range[1].format('YYYY-MM-DD'),
        teardown_date: values.teardown_date.format('YYYY-MM-DD'),
        status: values.status,
        max_booths: values.max_booths,
      }

      if (editingExhibition) {
        await exhibitionApi.update(editingExhibition.id, data)
        message.success('更新成功')
      } else {
        await exhibitionApi.create(data)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchExhibitions()
    } catch (error: any) {
      if (error.response?.data) {
        const errors = error.response.data
        Object.keys(errors).forEach(key => {
          message.error(`${key}: ${errors[key].join(', ')}`)
        })
      } else {
        message.error(editingExhibition ? '更新失败' : '创建失败')
      }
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

  const columns = [
    {
      title: '展会名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '展会代码',
      dataIndex: 'code',
      key: 'code',
      width: 120,
    },
    {
      title: '地点',
      dataIndex: 'location',
      key: 'location',
      width: 120,
    },
    {
      title: '展馆',
      dataIndex: 'venue',
      key: 'venue',
      width: 150,
    },
    {
      title: '开始日期',
      dataIndex: 'start_date',
      key: 'start_date',
      width: 120,
    },
    {
      title: '结束日期',
      dataIndex: 'end_date',
      key: 'end_date',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string, record: Exhibition) => (
        <Tag color={getStatusColor(status)}>{record.status_display}</Tag>
      ),
    },
    {
      title: '展位',
      key: 'booths',
      width: 100,
      render: (record: Exhibition) => `${record.registered_booths}/${record.max_booths}`,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (record: Exhibition) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/exhibitions/${record.id}`)}
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="确认删除"
            description="确定要删除这个展会吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>展会管理</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          新建展会
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={6}>
            <Input
              placeholder="搜索展会名称/代码/地点"
              prefix={<SearchOutlined />}
              value={searchParams.search}
              onChange={(e) => setSearchParams({ ...searchParams, search: e.target.value })}
              onPressEnter={handleSearch}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="选择状态"
              allowClear
              style={{ width: '100%' }}
              value={searchParams.status || undefined}
              onChange={(value) => setSearchParams({ ...searchParams, status: value || '' })}
              options={[
                { label: '草稿', value: 'draft' },
                { label: '已发布', value: 'published' },
                { label: '报名中', value: 'registration' },
                { label: '进行中', value: 'ongoing' },
                { label: '已结束', value: 'ended' },
                { label: '已取消', value: 'cancelled' },
              ]}
            />
          </Col>
          <Col span={4}>
            <Space>
              <Button type="primary" onClick={handleSearch}>搜索</Button>
              <Button onClick={handleReset}>重置</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table
        columns={columns}
        dataSource={exhibitions}
        rowKey="id"
        loading={loading}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条`,
          onChange: (page, size) => {
            setCurrentPage(page)
            setPageSize(size)
          },
        }}
      />

      <Modal
        title={editingExhibition ? '编辑展会' : '新建展会'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={700}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="展会名称"
                rules={[{ required: true, message: '请输入展会名称' }]}
              >
                <Input placeholder="请输入展会名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="code"
                label="展会代码"
                rules={[{ required: true, message: '请输入展会代码' }]}
              >
                <Input placeholder="请输入展会代码，如：EX2024001" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="location"
                label="举办地点"
                rules={[{ required: true, message: '请输入举办地点' }]}
              >
                <Input placeholder="如：上海" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="venue"
                label="展馆名称"
                rules={[{ required: true, message: '请输入展馆名称' }]}
              >
                <Input placeholder="如：上海新国际博览中心" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="date_range"
                label="展会日期"
                rules={[{ required: true, message: '请选择展会日期' }]}
              >
                <RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="setup_date_range"
                label="搭建日期"
                rules={[{ required: true, message: '请选择搭建日期' }]}
              >
                <RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="teardown_date"
                label="撤展日期"
                rules={[{ required: true, message: '请选择撤展日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="max_booths"
                label="最大展位数"
                rules={[{ required: true, message: '请输入最大展位数' }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="status"
                label="状态"
                rules={[{ required: true, message: '请选择状态' }]}
              >
                <Select options={[
                  { label: '草稿', value: 'draft' },
                  { label: '已发布', value: 'published' },
                  { label: '报名中', value: 'registration' },
                  { label: '进行中', value: 'ongoing' },
                  { label: '已结束', value: 'ended' },
                  { label: '已取消', value: 'cancelled' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="展会描述">
            <Input.TextArea rows={3} placeholder="请输入展会描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
