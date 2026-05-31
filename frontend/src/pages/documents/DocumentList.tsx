import { useEffect, useState } from 'react'
import { Table, Button, Tag, Space, message, Modal, Form, Input, Select, Row, Col, Card, Upload, DatePicker } from 'antd'
import { PlusOutlined, EyeOutlined, SearchOutlined, CheckOutlined, UploadOutlined, DownloadOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { documentApi, exhibitionApi, exhibitorApi } from '../../services/api'
import type { DocumentSubmission, Exhibition, Exhibitor } from '../../types'
import dayjs from 'dayjs'

export default function DocumentList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [documents, setDocuments] = useState<DocumentSubmission[]>([])
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([])
  const [exhibitors, setExhibitors] = useState<Exhibitor[]>([])
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [modalVisible, setModalVisible] = useState(false)
  const [auditModalVisible, setAuditModalVisible] = useState(false)
  const [currentDoc, setCurrentDoc] = useState<DocumentSubmission | null>(null)
  const [form] = Form.useForm()
  const [auditForm] = Form.useForm()
  const [searchParams, setSearchParams] = useState({ search: '', status: '' })

  useEffect(() => {
    fetchExhibitions()
    fetchExhibitors()
    fetchDocuments()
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

  const fetchDocuments = async () => {
    setLoading(true)
    try {
      const params: any = { page: currentPage, page_size: pageSize }
      if (searchParams.search) params.search = searchParams.search
      if (searchParams.status) params.status = searchParams.status
      const response = await documentApi.getList(params)
      setDocuments(response.data.results || [])
      setTotal(response.data.count || 0)
    } catch (error) {
      message.error('获取资料列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    form.resetFields()
    setModalVisible(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const data = {
        ...values,
        deadline: values.deadline?.format('YYYY-MM-DD'),
      }
      await documentApi.create(data)
      message.success('创建成功')
      setModalVisible(false)
      fetchDocuments()
    } catch (error: any) {
      message.error(error.response?.data?.detail || '创建失败')
    }
  }

  const handleAudit = (record: DocumentSubmission) => {
    setCurrentDoc(record)
    auditForm.resetFields()
    setAuditModalVisible(true)
  }

  const handleAuditSubmit = async () => {
    try {
      const values = await auditForm.validateFields()
      if (currentDoc) {
        await documentApi.audit(currentDoc.id, values)
        message.success('审核成功')
        setAuditModalVisible(false)
        fetchDocuments()
      }
    } catch (error) {
      message.error('审核失败')
    }
  }

  const handleDownload = async (record: DocumentSubmission) => {
    try {
      const response = await documentApi.download(record.id)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', record.file_name || 'document')
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (error) {
      message.error('下载失败')
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'warning', submitted: 'processing', approved: 'success', rejected: 'error',
    }
    return colorMap[status] || 'default'
  }

  const columns = [
    { title: '资料名称', dataIndex: 'document_name', key: 'document_name', width: 200 },
    { title: '资料类型', dataIndex: 'document_type', key: 'document_type', width: 120, render: (type: string, record: DocumentSubmission) => record.document_type_display },
    { title: '展商', dataIndex: 'exhibitor_name', key: 'exhibitor', width: 150 },
    { title: '截止日期', dataIndex: 'deadline', key: 'deadline', width: 120 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (status: string, record: DocumentSubmission) => (
      <Tag color={getStatusColor(status)}>{record.status_display}</Tag>
    )},
    { title: '操作', key: 'action', width: 180, render: (record: DocumentSubmission) => (
      <Space>
        <Button type="text" icon={<EyeOutlined />} onClick={() => navigate(`/documents/${record.id}`)} />
        {record.status === 'submitted' && (
          <Button type="text" icon={<CheckOutlined />} style={{ color: '#52c41a' }} onClick={() => handleAudit(record)} />
        )}
        {record.file_path && (
          <Button type="text" icon={<DownloadOutlined />} onClick={() => handleDownload(record)} />
        )}
      </Space>
    )},
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>资料提交</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新建资料</Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={6}>
            <Input placeholder="搜索资料名称" prefix={<SearchOutlined />} value={searchParams.search}
              onChange={(e) => setSearchParams({ ...searchParams, search: e.target.value })} onPressEnter={() => { setCurrentPage(1); fetchDocuments() }} />
          </Col>
          <Col span={4}>
            <Select placeholder="选择状态" allowClear style={{ width: '100%' }} value={searchParams.status || undefined}
              onChange={(value) => setSearchParams({ ...searchParams, status: value || '' })}
              options={[
                { label: '待提交', value: 'pending' },
                { label: '已提交', value: 'submitted' },
                { label: '已通过', value: 'approved' },
                { label: '已拒绝', value: 'rejected' },
              ]} />
          </Col>
          <Col span={4}>
            <Space>
              <Button type="primary" onClick={() => { setCurrentPage(1); fetchDocuments() }}>搜索</Button>
              <Button onClick={() => { setSearchParams({ search: '', status: '' }); setCurrentPage(1); setTimeout(() => fetchDocuments(), 0) }}>重置</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table columns={columns} dataSource={documents} rowKey="id" loading={loading} scroll={{ x: 1000 }}
        pagination={{ current: currentPage, pageSize, total, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共 ${total} 条`,
          onChange: (page, size) => { setCurrentPage(page); setPageSize(size) } }} />

      <Modal title="新建资料" open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={600} destroyOnClose>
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
          <Form.Item name="document_name" label="资料名称" rules={[{ required: true }]}>
            <Input placeholder="请输入资料名称" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="document_type" label="资料类型" rules={[{ required: true }]}>
                <Select options={[
                  { label: '营业执照', value: 'business_license' },
                  { label: '身份证', value: 'id_card' },
                  { label: '产品目录', value: 'product_catalog' },
                  { label: '展台设计图', value: 'booth_design' },
                  { label: '安全承诺书', value: 'safety_commitment' },
                  { label: '其他', value: 'other' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="deadline" label="截止日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="说明">
            <Input.TextArea rows={3} placeholder="请输入说明" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="审核资料" open={auditModalVisible} onOk={handleAuditSubmit} onCancel={() => setAuditModalVisible(false)}>
        {currentDoc && (
          <div style={{ marginBottom: 16 }}>
            <p><strong>资料名称：</strong>{currentDoc.document_name}</p>
            <p><strong>展商：</strong>{currentDoc.exhibitor_name}</p>
            <p><strong>资料类型：</strong>{currentDoc.document_type_display}</p>
          </div>
        )}
        <Form form={auditForm} layout="vertical">
          <Form.Item name="status" label="审核结果" rules={[{ required: true }]}>
            <Select options={[
              { label: '通过', value: 'approved' },
              { label: '拒绝', value: 'rejected' },
            ]} />
          </Form.Item>
          <Form.Item name="review_comment" label="审核意见">
            <Input.TextArea rows={3} placeholder="请输入审核意见" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
