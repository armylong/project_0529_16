import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Descriptions, Tag, Spin, message, Button, Space, Modal, Form, Input, Select, Row, Col, Tabs, Table, Progress } from 'antd'
import { EditOutlined, CheckOutlined, FileTextOutlined, BuildOutlined, CustomerServiceOutlined } from '@ant-design/icons'
import { exhibitorApi } from '../../services/api'
import type { Exhibitor } from '../../types'

export default function ExhibitorDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [exhibitor, setExhibitor] = useState<Exhibitor | null>(null)
  const [auditModalVisible, setAuditModalVisible] = useState(false)
  const [auditForm] = Form.useForm()

  useEffect(() => {
    if (id) {
      fetchExhibitor(Number(id))
    }
  }, [id])

  const fetchExhibitor = async (exhibitorId: number) => {
    setLoading(true)
    try {
      const response = await exhibitorApi.getDetail(exhibitorId)
      setExhibitor(response.data)
    } catch (error) {
      message.error('获取展商详情失败')
    } finally {
      setLoading(false)
    }
  }

  const handleAudit = () => {
    auditForm.resetFields()
    setAuditModalVisible(true)
  }

  const handleAuditSubmit = async () => {
    try {
      const values = await auditForm.validateFields()
      if (exhibitor) {
        await exhibitorApi.audit(exhibitor.id, values)
        message.success('审核成功')
        setAuditModalVisible(false)
        fetchExhibitor(exhibitor.id)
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

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!exhibitor) {
    return <div>展商不存在</div>
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1>{exhibitor.company_name}</h1>
        <Space>
          {exhibitor.status === 'pending' && (
            <Button type="primary" icon={<CheckOutlined />} onClick={handleAudit}>
              审核
            </Button>
          )}
          <Button icon={<FileTextOutlined />} onClick={() => navigate('/documents')}>
            资料管理
          </Button>
          <Button icon={<BuildOutlined />} onClick={() => navigate('/construction')}>
            搭建任务
          </Button>
          <Button icon={<CustomerServiceOutlined />} onClick={() => navigate('/services')}>
            服务申请
          </Button>
        </Space>
      </div>
      
      <Tabs
        items={[
          {
            key: 'basic',
            label: '基本信息',
            children: (
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                  <Card title="公司信息">
                    <Descriptions column={1}>
                      <Descriptions.Item label="公司名称">{exhibitor.company_name}</Descriptions.Item>
                      <Descriptions.Item label="公司类型">{exhibitor.company_type_display}</Descriptions.Item>
                      <Descriptions.Item label="营业执照号">{(exhibitor as any).business_license || '-'}</Descriptions.Item>
                      <Descriptions.Item label="公司地址">{(exhibitor as any).company_address || '-'}</Descriptions.Item>
                    </Descriptions>
                  </Card>
                </Col>
                
                <Col xs={24} lg={12}>
                  <Card title="联系信息">
                    <Descriptions column={1}>
                      <Descriptions.Item label="联系人">{exhibitor.contact_name}</Descriptions.Item>
                      <Descriptions.Item label="联系电话">{exhibitor.contact_phone}</Descriptions.Item>
                      <Descriptions.Item label="联系邮箱">{exhibitor.contact_email}</Descriptions.Item>
                      <Descriptions.Item label="公司网站">{(exhibitor as any).company_website || '-'}</Descriptions.Item>
                    </Descriptions>
                  </Card>
                </Col>

                <Col xs={24} lg={12}>
                  <Card title="展会信息">
                    <Descriptions column={1}>
                      <Descriptions.Item label="所属展会">{(exhibitor as any).exhibition_name}</Descriptions.Item>
                      <Descriptions.Item label="展位号">{exhibitor.booth_number || '未分配'}</Descriptions.Item>
                      <Descriptions.Item label="展位面积">{exhibitor.booth_area} ㎡</Descriptions.Item>
                      <Descriptions.Item label="状态">
                        <Tag color={getStatusColor(exhibitor.status)}>
                          {exhibitor.status_display}
                        </Tag>
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                </Col>

                <Col xs={24} lg={12}>
                  <Card title="审核信息">
                    <Descriptions column={1}>
                      <Descriptions.Item label="审核状态">
                        <Tag color={getStatusColor(exhibitor.status)}>
                          {exhibitor.status_display}
                        </Tag>
                      </Descriptions.Item>
                      <Descriptions.Item label="审核人">{(exhibitor as any).auditor_name || '-'}</Descriptions.Item>
                      <Descriptions.Item label="审核时间">
                        {(exhibitor as any).audit_time 
                          ? new Date((exhibitor as any).audit_time).toLocaleString() 
                          : '-'}
                      </Descriptions.Item>
                      <Descriptions.Item label="审核意见">{(exhibitor as any).audit_comment || '-'}</Descriptions.Item>
                    </Descriptions>
                  </Card>
                </Col>

                {(exhibitor as any).company_introduction && (
                  <Col xs={24}>
                    <Card title="公司简介">
                      <p>{(exhibitor as any).company_introduction}</p>
                    </Card>
                  </Col>
                )}

                {(exhibitor as any).products_description && (
                  <Col xs={24}>
                    <Card title="展品描述">
                      <p>{(exhibitor as any).products_description}</p>
                    </Card>
                  </Col>
                )}
              </Row>
            ),
          },
          {
            key: 'progress',
            label: '进度状态',
            children: (
              <Row gutter={[16, 16]}>
                <Col xs={24}>
                  <Card title="整体进度">
                    <Row gutter={16}>
                      <Col span={6}>
                        <div style={{ textAlign: 'center' }}>
                          <Progress 
                            type="circle" 
                            percent={exhibitor.progress_status?.registration ? 100 : 0} 
                            format={() => exhibitor.progress_status?.registration ? '已完成' : '待审核'}
                            strokeColor={exhibitor.progress_status?.registration ? '#52c41a' : '#faad14'}
                          />
                          <p style={{ marginTop: 8 }}>报名审核</p>
                        </div>
                      </Col>
                      <Col span={6}>
                        <div style={{ textAlign: 'center' }}>
                          <Progress 
                            type="circle" 
                            percent={exhibitor.progress_status?.documents ? 100 : 50} 
                            format={() => exhibitor.progress_status?.documents_progress || '0/0'}
                            strokeColor={exhibitor.progress_status?.documents ? '#52c41a' : '#faad14'}
                          />
                          <p style={{ marginTop: 8 }}>资料提交</p>
                        </div>
                      </Col>
                      <Col span={6}>
                        <div style={{ textAlign: 'center' }}>
                          <Progress 
                            type="circle" 
                            percent={exhibitor.progress_status?.construction ? 100 : 50} 
                            format={() => exhibitor.progress_status?.construction_progress || '0/0'}
                            strokeColor={exhibitor.progress_status?.construction ? '#52c41a' : '#faad14'}
                          />
                          <p style={{ marginTop: 8 }}>搭建任务</p>
                        </div>
                      </Col>
                      <Col span={6}>
                        <div style={{ textAlign: 'center' }}>
                          <Progress 
                            type="circle" 
                            percent={exhibitor.progress_status?.overall_ready ? 100 : 50} 
                            format={() => exhibitor.progress_status?.overall_ready ? '准备就绪' : '进行中'}
                            strokeColor={exhibitor.progress_status?.overall_ready ? '#52c41a' : '#faad14'}
                          />
                          <p style={{ marginTop: 8 }}>总体状态</p>
                        </div>
                      </Col>
                    </Row>
                  </Card>
                </Col>
              </Row>
            ),
          },
        ]}
      />

      <Modal
        title="审核展商"
        open={auditModalVisible}
        onOk={handleAuditSubmit}
        onCancel={() => setAuditModalVisible(false)}
      >
        <div style={{ marginBottom: 16 }}>
          <p><strong>公司名称：</strong>{exhibitor.company_name}</p>
          <p><strong>联系人：</strong>{exhibitor.contact_name}</p>
          <p><strong>联系电话：</strong>{exhibitor.contact_phone}</p>
        </div>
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
