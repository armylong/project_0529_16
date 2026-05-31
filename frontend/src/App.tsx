import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from './stores/auth'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ExhibitionList from './pages/exhibitions/ExhibitionList'
import ExhibitionDetail from './pages/exhibitions/ExhibitionDetail'
import ExhibitorList from './pages/exhibitors/ExhibitorList'
import ExhibitorDetail from './pages/exhibitors/ExhibitorDetail'
import BoothList from './pages/booths/BoothList'
import BoothDetail from './pages/booths/BoothDetail'
import ServiceList from './pages/services/ServiceList'
import ServiceDetail from './pages/services/ServiceDetail'
import ConstructionList from './pages/construction/ConstructionList'
import ConstructionDetail from './pages/construction/ConstructionDetail'
import DocumentList from './pages/documents/DocumentList'
import DocumentDetail from './pages/documents/DocumentDetail'
import IssueList from './pages/issues/IssueList'
import IssueDetail from './pages/issues/IssueDetail'
import ProgressBoard from './pages/progress/ProgressBoard'

function App() {
  const { token, initializeAuth } = useAuthStore()

  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])

  if (!token) {
    return <Login />
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        
        <Route path="/exhibitions" element={<ExhibitionList />} />
        <Route path="/exhibitions/:id" element={<ExhibitionDetail />} />
        
        <Route path="/exhibitors" element={<ExhibitorList />} />
        <Route path="/exhibitors/:id" element={<ExhibitorDetail />} />
        
        <Route path="/booths" element={<BoothList />} />
        <Route path="/booths/:id" element={<BoothDetail />} />
        
        <Route path="/services" element={<ServiceList />} />
        <Route path="/services/:id" element={<ServiceDetail />} />
        
        <Route path="/construction" element={<ConstructionList />} />
        <Route path="/construction/:id" element={<ConstructionDetail />} />
        
        <Route path="/documents" element={<DocumentList />} />
        <Route path="/documents/:id" element={<DocumentDetail />} />
        
        <Route path="/issues" element={<IssueList />} />
        <Route path="/issues/:id" element={<IssueDetail />} />
        
        <Route path="/progress" element={<ProgressBoard />} />
      </Routes>
    </Layout>
  )
}

export default App
