import { useEffect, useState } from 'react'
import { Table, Button, Tag, Space, message, Popconfirm, Modal, Form, Input, Select, Row, Col, Card, InputNumber } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { exhibitorApi, exhibitionApi } from '../../services/api'
import type { Exhibitor, Exhibition } from '../../types'

export default function ExhibitorList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [exhibitors, setExhibitors] = useState<Exhibitor[]>([])
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([])
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [modalVisible, setModalVisible] = useState(false)
  const [auditModalVisible, setAuditModalVisible] = useState(false)
  const [editingExhibitor, setEditingExhibitor] = useState<Exhibitor | null>(null)
  const [auditingExhibitor, setAuditingExhibitor] = useState<Exhibitor | null>(null)
  const [form] = Form.useForm()
  const [auditForm] = Form.useForm()
  const [searchParams, setSearchParams] = useState({
    search: '',
    status: '',
    exhibition: '',
  })

  useEffect(() => {
    fetchExhibitions()
    fetchExhibitors()
  }, [currentPage, pageSize])

  const fetchExhibitions = async () => {
    try {
      const response = await exhibitionApi.getList({ page_size: 100 })
      setExhibitions(response.data.results || [])
    } catch (error) {
      console.error('获取展会列表失败')
    }
  }

  const fetchExhibitors = async () => {
    setLoading(true)
    try {
      const params: any = {
        page: currentPage,
        page_size: pageSize,
      }
      if (searchParams.search) params.search = searchParams.search
      if (searchParams.status) params.status = searchParams.status
      if (searchParams.exhibition) params.exhibition = searchParams.exhibition
      
      const response = await exhibitorApi.getList(params)
      setExhibitors(response.data.results || [])
      setTotal(response.data.count || 0)
    } catch (error) {
      message.error('获取展商列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setCurrentPage(1)
    fetchExhibitors()
  }

  const handleReset = () => {
    setSearchParams({ search: '', status: '', exhibition: '' })
    setCurrentPage(1)
    setTimeout(() => fetchExhibitors(), 0)
  }

  const handleDelete = async (id: number) => {
    try {
      await exhibitorApi.delete(id)
      message.success('删除成功')
      fetchExhibitors()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleCreate = () => {
    setEditingExhibitor(null)
    form.resetFields()
    form.setFieldsValue({
      company_type: 'manufacturer',
    })
    setModalVisible(true)
  }

  const handleEdit = (record: Exhibitor) => {
    setEditingExhibitor(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleAudit = (record: Exhibitor) => {
    setAuditingExhibitor(record)
    auditForm.resetFields()
    setAuditModalVisible(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      
      if (editingExhibitor) {
        await exhibitorApi.update(editingExhibitor.id, values)
        message.success('更新成功')
      } else {
        await exhibitorApi.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchExhibitors()
    } catch (error: any) {
      if (error.response?.data) {
        const errors = error.response.data
        Object.keys(errors).forEach(key => {
          message.error(`${key}: ${errors[key].join(', ')}`)
        })
      } else {
        message.error(editingExhibitor ? '更新失败' : '创建失败')
      }
    }
  }

  const handleAuditSubmit = async () => {
    try {
      const values = await auditForm.validateFields()
      if (auditingExhibitor) {
        await exhibitorApi.audit(auditingExhibitor.id, values)
        message.success('审核成功')
        setAuditModalVisible(false)
        fetchExhibitors()
      }
    } catch (error) {
      message.error('审核失败')
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'warning',
      approved: 'success',
      rejected: 'error',
      cancelled: 'default',
    }
    return colorMap[status] || 'default'
  }

  const columns = [
    {
      title: '公司名称',
      dataIndex: 'company_name',
      key: 'company_name',
      width: 180,
    },
    {
      title: '公司类型',
      dataIndex: 'company_type_display',
      key: 'company_type',
      width: 100,
    },
    {
      title: '联系人',
      dataIndex: 'contact_name',
      key: 'contact_name',
      width: 100,
    },
    {
      title: '联系电话',
      dataIndex: 'contact_phone',
      key: 'contact_phone',
      width: 120,
    },
    {
      title: '展位号',
      dataIndex: 'booth_number',
      key: 'booth_number',
      width: 100,
      render: (booth: string) => booth || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string, record: Exhibitor) => (
        <Tag color={getStatusColor(status)}>{record.status_display}</Tag>
      ),
    },
    {
      title: '进度',
      key: 'progress',
      width: 100,
      render: (record: Exhibitor) => (
        <Tag color={record.progress_status?.overall_ready ? 'success' : 'warning'}>
          {record.progress_status?.overall_ready ? '准备就绪' : '进行中'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (record: Exhibitor) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/exhibitors/${record.id}`)}
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          {record.status === 'pending' && (
            <Button
              type="text"
              icon={<CheckOutlined />}
              style={{ color: '#52c41a' }}
              onClick={() => handleAudit(record)}
            />
          )}
          <Popconfirm
            title="确认删除"
            description="确定要删除这个展商吗？"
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
        <h1>展商管理</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          新建展商
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={5}>
            <Input
              placeholder="搜索公司名称/联系人"
              prefix={<SearchOutlined />}
              value={searchParams.search}
              onChange={(e) => setSearchParams({ ...searchParams, search: e.target.value })}
              onPressEnter={handleSearch}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="选择展会"
              allowClear
              style={{ width: '100%' }}
              value={searchParams.exhibition ? Number(searchParams.exhibition) : undefined}
              onChange={(value) => setSearchParams({ ...searchParams, exhibition: value?.toString() || '' })}
              options={exhibitions.map(e => ({ label: e.name, value: e.id }))}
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
                { label: '待审核', value: 'pending' },
                { label: '已通过', value: 'approved' },
                { label: '已拒绝', value: 'rejected' },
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
        dataSource={exhibitors}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1200 }}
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
        title={editingExhibitor ? '编辑展商' : '新建展商'}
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
                name="exhibition"
                label="所属展会"
                rules={[{ required: true, message: '请选择展会' }]}
              >
                <Select
                  placeholder="请选择展会"
                  options={exhibitions.map(e => ({ label: e.name, value: e.id }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="company_name"
                label="公司名称"
                rules={[{ required: true, message: '请输入公司名称' }]}
              >
                <Input placeholder="请输入公司名称" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="company_type"
                label="公司类型"
                rules={[{ required: true, message: '请选择公司类型' }]}
              >
                <Select options={[
                  { label: '制造商', value: 'manufacturer' },
                  { label: '经销商', value: 'distributor' },
                  { label: '服务商', value: 'service' },
                  { label: '行业协会', value: 'association' },
                  { label: '媒体', value: 'media' },
                  { label: '其他', value: 'other' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="business_license" label="营业执照号">
                <Input placeholder="请输入营业执照号" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="contact_name"
                label="联系人"
                rules={[{ required: true, message: '请输入联系人' }]}
              >
                <Input placeholder="请输入联系人姓名" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="contact_phone"
                label="联系电话"
                rules={[{ required: true, message: '请输入联系电话' }]}
              >
                <Input placeholder="请输入联系电话" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="contact_email"
                label="联系邮箱"
                rules={[{ required: true, type: 'email', message: '请输入有效邮箱' }]}
              >
                <Input placeholder="请输入联系邮箱" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="booth_number" label="展位号">
                <Input placeholder="如：A001" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="booth_area" label="展位面积(㎡)">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="company_address" label="公司地址">
            <Input placeholder="请输入公司地址" />
          </Form.Item>
          <Form.Item name="company_introduction" label="公司简介">
            <Input.TextArea rows={3} placeholder="请输入公司简介" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="审核展商"
        open={auditModalVisible}
        onOk={handleAuditSubmit}
        onCancel={() => setAuditModalVisible(false)}
      >
        {auditingExhibitor && (
          <div style={{ marginBottom: 16 }}>
            <p><strong>公司名称：</strong>{auditingExhibitor.company_name}</p>
            <p><strong>联系人：</strong>{auditingExhibitor.contact_name}</p>
            <p><strong>联系电话：</strong>{auditingExhibitor.contact_phone}</p>
          </div>
        )}
        <Form form={auditForm} layout="vertical">
          <Form.Item
            name="status"
            label="审核结果"
            rules={[{ required: true, message: '请选择审核结果' }]}
          >
            <Select options={[
              { label: '通过', value: 'approved' },
              { label: '拒绝', value: 'rejected' },
            ]} />
          </Form.Item>
          <Form.Item name="audit_comment" label="审核意见">
            <Input.TextArea rows={3} placeholder="请输入审核意见" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
