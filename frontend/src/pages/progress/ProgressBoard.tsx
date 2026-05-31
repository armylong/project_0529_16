import { useEffect, useState } from 'react'
import { Card, Table, Tag, Progress, Row, Col, Statistic, Spin, message } from 'antd'
import { exhibitorApi, constructionApi, documentApi } from '../../services/api'
import type { Exhibitor, ConstructionTask } from '../../types'

export default function ProgressBoard() {
  const [loading, setLoading] = useState(true)
  const [exhibitors, setExhibitors] = useState<Exhibitor[]>([])
  const [stats, setStats] = useState({
    totalExhibitors: 0,
    readyExhibitors: 0,
    inProgressExhibitors: 0,
    totalTasks: 0,
    completedTasks: 0,
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [exhibitorRes, constructionRes] = await Promise.all([
        exhibitorApi.getDashboard(),
        constructionApi.getDashboard(),
      ])
      
      setExhibitors(exhibitorRes.data.exhibitors || [])
      setStats({
        totalExhibitors: exhibitorRes.data.statistics?.total_exhibitors || 0,
        readyExhibitors: exhibitorRes.data.exhibitors?.filter((e: Exhibitor) => e.progress_status?.overall_ready).length || 0,
        inProgressExhibitors: exhibitorRes.data.exhibitors?.filter((e: Exhibitor) => !e.progress_status?.overall_ready).length || 0,
        totalTasks: constructionRes.data?.total_tasks || 0,
        completedTasks: constructionRes.data?.completed_tasks || 0,
      })
    } catch (error) {
      message.error('获取进度数据失败')
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { title: '展商', dataIndex: 'company_name', key: 'company_name' },
    { title: '展位号', dataIndex: 'booth_number', key: 'booth_number', render: (booth: string) => booth || '-' },
    { title: '报名审核', key: 'registration', render: (record: Exhibitor) => <Tag color={record.progress_status?.registration ? 'success' : 'warning'}>{record.progress_status?.registration ? '已通过' : '待审核'}</Tag> },
    { title: '资料提交', key: 'documents', render: (record: Exhibitor) => <Tag color={record.progress_status?.documents ? 'success' : 'warning'}>{record.progress_status?.documents_progress}</Tag> },
    { title: '搭建任务', key: 'construction', render: (record: Exhibitor) => <Tag color={record.progress_status?.construction ? 'success' : 'warning'}>{record.progress_status?.construction_progress}</Tag> },
    { title: '总体状态', key: 'overall', render: (record: Exhibitor) => <Tag color={record.progress_status?.overall_ready ? 'success' : 'warning'}>{record.progress_status?.overall_ready ? '准备就绪' : '进行中'}</Tag> },
  ]

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><Spin size="large" /></div>

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>展商进度看板</h1>
      
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="总展商数" value={stats.totalExhibitors} /></Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="准备就绪" value={stats.readyExhibitors} valueStyle={{ color: '#52c41a' }} /></Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="进行中" value={stats.inProgressExhibitors} valueStyle={{ color: '#faad14' }} /></Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="搭建完成率" value={stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0} suffix="%" /></Card>
        </Col>
      </Row>

      <Card title="展商进度明细">
        <Table columns={columns} dataSource={exhibitors} rowKey="id" />
      </Card>
    </div>
  )
}
