// User Types
export interface User {
  id: number
  username: string
  email: string
  role: 'admin' | 'organizer' | 'exhibitor' | 'constructor' | 'auditor'
  role_display: string
  phone?: string
  company_name?: string
  avatar?: string
  created_at: string
}

// Exhibition Types
export interface Exhibition {
  id: number
  name: string
  code: string
  description?: string
  location: string
  venue: string
  start_date: string
  end_date: string
  setup_start_date: string
  setup_end_date: string
  teardown_date: string
  status: string
  status_display: string
  max_booths: number
  registered_booths: number
  progress_percentage: number
  organizer_name: string
  banner?: string
}

// Exhibitor Types
export interface Exhibitor {
  id: number
  company_name: string
  company_type: string
  company_type_display: string
  contact_name: string
  contact_phone: string
  contact_email: string
  booth_number?: string
  booth_area: number
  status: string
  status_display: string
  exhibition_name: string
  progress_status: {
    registration: boolean
    documents: boolean
    documents_progress: string
    construction: boolean
    construction_progress: string
    overall_ready: boolean
  }
  created_at: string
}

// Booth Types
export interface Booth {
  id: number
  booth_number: string
  booth_type: string
  booth_type_display: string
  area: number
  floor: number
  area_number?: string
  status: string
  status_display: string
  exhibition_name: string
  exhibitor_name?: string
  base_price: number
  has_electricity: boolean
  has_water: boolean
  has_internet: boolean
  has_aircon: boolean
}

// Service Types
export interface ServiceApplication {
  id: number
  title: string
  category: number
  category_name: string
  exhibitor_name: string
  exhibition_name: string
  quantity: number
  unit_price: number
  total_price: number
  status: string
  status_display: string
  processing_date?: string
  created_at: string
}

// Construction Types
export interface ConstructionTask {
  id: number
  task_name: string
  task_type: string
  task_type_display: string
  exhibitor_name: string
  constructor_name?: string
  planned_start: string
  planned_end: string
  actual_start?: string
  actual_end?: string
  status: string
  status_display: string
  progress: number
  is_overdue: boolean
  created_at: string
}

// Document Types
export interface Document {
  id: number
  title: string
  exhibitor_name: string
  template_name?: string
  file_type: string
  file_size: number
  status: string
  status_display: string
  submitted_at?: string
  reviewer_name?: string
  reviewed_at?: string
  version: number
  created_at: string
}

// Issue Types
export interface Issue {
  id: number
  title: string
  issue_type: string
  issue_type_display: string
  priority: string
  priority_display: string
  status: string
  status_display: string
  location?: string
  reporter_name: string
  assignee_name?: string
  exhibitor_name?: string
  created_at: string
  updated_at: string
}

// API Response Types
export interface ApiResponse<T> {
  count: number
  next?: string
  previous?: string
  results: T[]
}

export interface Statistics {
  total_exhibitors: number
  pending_approval: number
  approved: number
  rejected: number
}
