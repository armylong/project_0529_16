import { Layout as AntLayout, Menu, Button, Avatar, Dropdown, Badge } from 'antd'
import {
  DashboardOutlined,
  CalendarOutlined,
  TeamOutlined,
  AppstoreOutlined,
  CustomerServiceOutlined,
  BuildOutlined,
  FileTextOutlined,
  ExclamationCircleOutlined,
  BarChartOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../stores/auth'
import type { MenuProps } from 'antd'

const { Header, Sider, Content } = AntLayout

interface LayoutProps {
  children: React.ReactNode
}

const menuItems: MenuProps['items'] = [
  {
    key: '/dashboard',
    icon: <DashboardOutlined />,
    label: '仪表盘',
  },
  {
    key: '/exhibitions',
    icon: <CalendarOutlined />,
    label: '展会管理',
  },
  {
    key: '/exhibitors',
    icon: <TeamOutlined />,
    label: '展商管理',
  },
  {
    key: '/booths',
    icon: <AppstoreOutlined />,
    label: '展位管理',
  },
  {
    key: '/services',
    icon: <CustomerServiceOutlined />,
    label: '服务申请',
  },
  {
    key: '/construction',
    icon: <BuildOutlined />,
    label: '搭建任务',
  },
  {
    key: '/documents',
    icon: <FileTextOutlined />,
    label: '资料提交',
  },
  {
    key: '/issues',
    icon: <ExclamationCircleOutlined />,
    label: '现场问题',
  },
  {
    key: '/progress',
    icon: <BarChartOutlined />,
    label: '进度看板',
  },
]

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, clearAuth } = useAuthStore()

  const handleLogout = () => {
    clearAuth()
    navigate('/login')
  }

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ]

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider
        theme="light"
        style={{
          boxShadow: '2px 0 8px rgba(0,0,0,0.06)',
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
            会展服务系统
          </h2>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <AntLayout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          }}
        >
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} style={{ marginRight: 8 }} />
              <span>{user?.username || '用户'}</span>
            </div>
          </Dropdown>
        </Header>
        <Content
          style={{
            margin: 24,
            padding: 24,
            background: '#fff',
            borderRadius: 8,
            minHeight: 280,
          }}
        >
          {children}
        </Content>
      </AntLayout>
    </AntLayout>
  )
}
