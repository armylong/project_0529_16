import { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, List, Tag, Spin, message } from 'antd'
import {
  CalendarOutlined,
  TeamOutlined,
  AppstoreOutlined,
  BuildOutlined,
  FileTextOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons'
import { exhibitionApi, exhibitorApi, boothApi, constructionApi, documentApi, issueApi } from '../services/api'
import type { Exhibition, Exhibitor, ConstructionTask, Document, Issue } from '../types'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    exhibitions: 0,
    exhibitors: 0,
    booths: 0,
    constructionTasks: 0,
    documents: 0,
    issues: 0,
  })
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([])
  const [exhibitors, setExhibitors] = useState<Exhibitor[]>([])
  const [tasks, setTasks] = useState<ConstructionTask[]>([])
  const [issues, setIssues] = useState<Issue[]>([])

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch exhibitions
      const exhibitionRes = await exhibitionApi.getDashboard()
      setExhibitions(exhibitionRes.data.results || [])
      
      // Fetch exhibitor stats
      const exhibitorRes = await exhibitorApi.getDashboard()
      setExhibitors(exhibitorRes.data.exhibitors || [])
      
      // Fetch booth stats
      const boothRes = await boothApi.getStatistics()
      
      // Fetch construction stats
      const constructionRes = await constructionApi.getDashboard()
      
      // Fetch document stats
      const documentRes = await documentApi.getStatistics()
      
      // Fetch issue stats
      const issueRes = await issueApi.getStatistics()
      
      setStats({
        exhibitions: exhibitionRes.data.count || 0,
        exhibitors: exhibitorRes.data.statistics?.total_exhibitors || 0,
        booths: boothRes.data?.total_booths || 0,
        constructionTasks: constructionRes.data?.total_tasks || 0,
        documents: documentRes.data?.total_documents || 0,
        issues: issueRes.data?.total_issues || 0,
      })
    } catch (error) {
      message.error('获取仪表盘数据失败')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      draft: 'default',
      published: 'processing',
      registration: 'success',
      ongoing: 'success',
      ended: 'default',
      pending: 'warning',
      approved: 'success',
      rejected: 'error',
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

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>仪表盘</h1>
      
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={8} xl={4}>
          <Card>
            <Statistic
              title="展会数量"
              value={stats.exhibitions}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8} xl={4}>
          <Card>
            <Statistic
              title="展商数量"
              value={stats.exhibitors}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8} xl={4}>
          <Card>
            <Statistic
              title="展位数量"
              value={stats.booths}
              prefix={<AppstoreOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8} xl={4}>
          <Card>
            <Statistic
              title="搭建任务"
              value={stats.constructionTasks}
              prefix={<BuildOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8} xl={4}>
          <Card>
            <Statistic
              title="资料提交"
              value={stats.documents}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8} xl={4}>
          <Card>
            <Statistic
              title="现场问题"
              value={stats.issues}
              prefix={<ExclamationCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="近期展会">
            <List
              dataSource={exhibitions.slice(0, 5)}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={item.name}
                    description={`${item.location} · ${item.venue}`}
                  />
                  <div>
                    <Tag color={getStatusColor(item.status)}>
                      {item.status_display}
                    </Tag>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="展商进度">
            <List
              dataSource={exhibitors.slice(0, 5)}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={item.company_name}
                    description={`展位: ${item.booth_number || '未分配'}`}
                  />
                  <div>
                    <Tag color={item.progress_status?.overall_ready ? 'success' : 'warning'}>
                      {item.progress_status?.overall_ready ? '准备就绪' : '进行中'}
                    </Tag>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
