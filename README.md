# 会展展商服务与搭建进度系统

一个完整的会展管理系统，包含展会管理、展商管理、展位管理、服务申请、搭建任务、资料提交、审核、现场问题和展商进度看板等功能。

## 技术栈

- **后端**: Django 4.2 + Django REST Framework + SQLite
- **前端**: React 18 + TypeScript + Ant Design 5.x + Vite
- **容器化**: Docker + Docker Compose + Nginx

## 功能模块

### 1. 用户管理
- 多角色支持：管理员、展会组织者、展商、搭建商、审核员
- 用户注册/登录/登出
- 个人资料管理

### 2. 展会管理
- 展会创建、编辑、删除
- 展会阶段管理（报名、搭建、开展、撤展）
- 展会状态跟踪

### 3. 展商管理
- 展商报名与审核
- 展商信息管理
- 展商进度跟踪（报名、资料、搭建）

### 4. 展位管理
- 展位创建与分配
- 展位预订
- 展位布局图管理
- 展位统计

### 5. 服务申请
- 服务类别管理（电力、供水、网络、清洁、安保等）
- 服务申请提交与审核
- 服务反馈

### 6. 搭建任务
- 搭建任务创建与分配
- 进度跟踪
- 材料清单管理
- 任务验收

### 7. 资料提交
- 资料模板管理
- 资料上传与审核
- 版本控制
- 资料清单

### 8. 现场问题
- 问题上报
- 问题分配与处理
- 优先级管理
- 问题统计

### 9. 进度看板
- 展商进度总览
- 搭建进度统计
- 资料提交状态
- 整体准备情况

## 快速开始

### 使用 Docker（推荐）

1. **克隆项目**
```bash
cd exhibition-system
```

2. **构建并启动**
```bash
docker-compose up --build
```

3. **访问系统**
- 前端页面: http://localhost:8080
- API 接口: http://localhost:8000/api/
- Django Admin: http://localhost:8000/admin/

### 本地开发

#### 后端启动

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 运行迁移
python manage.py migrate

# 创建超级用户
python manage.py createsuperuser

# 启动服务
python manage.py runserver
```

#### 前端启动

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

## 测试账号

系统启动后会自动创建以下测试账号：

| 角色 | 用户名 | 密码 | 说明 |
|------|--------|------|------|
| 管理员 | admin | admin123 | 系统管理员，拥有所有权限 |
| 展会组织者 | organizer | organizer123 | 展会组织方 |
| 展商 | exhibitor | exhibitor123 | 参展企业 |
| 搭建商 | constructor | constructor123 | 搭建服务商 |

## 核心数据模型

### User（用户）
- 扩展 Django 用户模型
- 支持多种角色：admin, organizer, exhibitor, constructor, auditor
- 包含公司信息、联系方式等

### Exhibition（展会）
- 展会基本信息（名称、代码、地点、时间）
- 展会阶段管理
- 状态流转：草稿 -> 发布 -> 报名中 -> 进行中 -> 结束

### Exhibitor（展商）
- 展商公司信息
- 联系人信息
- 审核状态：待审核 -> 已通过/已拒绝
- 进度状态跟踪

### Booth（展位）
- 展位编号、类型、尺寸
- 状态：可预订、已预留、已占用、维护中
- 设施配置（电力、供水、网络、空调）

### ServiceApplication（服务申请）
- 服务类别
- 申请数量与价格
- 状态流转：待审核 -> 已批准 -> 处理中 -> 已完成

### ConstructionTask（搭建任务）
- 任务类型（展位搭建、装饰、电气等）
- 时间安排与进度
- 状态流转：待开始 -> 进行中 -> 待验收 -> 已完成

### Document（资料提交）
- 资料模板关联
- 版本控制
- 审核流程：草稿 -> 已提交 -> 审核中 -> 已通过/已驳回

### Issue（现场问题）
- 问题类型与优先级
- 状态流转：已上报 -> 已确认 -> 已分配 -> 处理中 -> 已解决 -> 已关闭
- 响应时间与解决时间统计

## API 接口

### 认证接口
- `POST /api/auth/login/` - 登录
- `POST /api/auth/register/` - 注册
- `POST /api/auth/logout/` - 登出
- `GET /api/auth/profile/` - 获取个人资料

### 展会接口
- `GET /api/exhibitions/` - 展会列表
- `GET /api/exhibitions/{id}/` - 展会详情
- `POST /api/exhibitions/create/` - 创建展会
- `PUT /api/exhibitions/{id}/update/` - 更新展会
- `DELETE /api/exhibitions/{id}/delete/` - 删除展会
- `GET /api/exhibitions/dashboard/` - 展会仪表盘

### 展商接口
- `GET /api/exhibitors/` - 展商列表
- `GET /api/exhibitors/{id}/` - 展商详情
- `POST /api/exhibitors/create/` - 创建展商
- `POST /api/exhibitors/{id}/audit/` - 审核展商
- `GET /api/exhibitors/dashboard/` - 展商仪表盘

### 展位接口
- `GET /api/booths/` - 展位列表
- `GET /api/booths/{id}/` - 展位详情
- `GET /api/booths/statistics/` - 展位统计
- `GET /api/booths/exhibition/{id}/map/` - 展位地图

### 服务接口
- `GET /api/services/` - 服务申请列表
- `POST /api/services/create/` - 创建申请
- `POST /api/services/{id}/audit/` - 审核申请
- `GET /api/services/statistics/` - 服务统计

### 搭建接口
- `GET /api/construction/` - 搭建任务列表
- `POST /api/construction/create/` - 创建任务
- `POST /api/construction/{id}/progress/` - 更新进度
- `POST /api/construction/{id}/inspect/` - 验收任务
- `GET /api/construction/dashboard/` - 搭建仪表盘

### 资料接口
- `GET /api/documents/` - 资料列表
- `POST /api/documents/create/` - 创建资料
- `POST /api/documents/{id}/submit/` - 提交资料
- `POST /api/documents/{id}/review/` - 审核资料
- `GET /api/documents/checklist/` - 资料清单

### 问题接口
- `GET /api/issues/` - 问题列表
- `POST /api/issues/create/` - 创建问题
- `POST /api/issues/{id}/assign/` - 分配问题
- `POST /api/issues/{id}/resolve/` - 解决问题
- `GET /api/issues/statistics/` - 问题统计

## 项目结构

```
exhibition-system/
├── backend/                    # Django 后端
│   ├── apps/                   # 应用模块
│   │   ├── users/              # 用户管理
│   │   ├── exhibitions/        # 展会管理
│   │   ├── exhibitors/         # 展商管理
│   │   ├── booths/             # 展位管理
│   │   ├── services/           # 服务申请
│   │   ├── construction/       # 搭建任务
│   │   ├── documents/          # 资料提交
│   │   └── issues/             # 现场问题
│   ├── config/                 # Django 配置
│   ├── manage.py
│   └── requirements.txt
├── frontend/                   # React 前端
│   ├── src/
│   │   ├── components/         # 公共组件
│   │   ├── pages/              # 页面组件
│   │   ├── services/           # API 服务
│   │   ├── stores/             # 状态管理
│   │   ├── types/              # TypeScript 类型
│   │   └── utils/              # 工具函数
│   ├── package.json
│   └── vite.config.ts
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── start.sh
└── README.md
```

## 开发说明

### 添加新的 API 接口

1. 在对应 app 的 `views.py` 中创建视图类
2. 在 `urls.py` 中注册路由
3. 在 `serializers.py` 中创建序列化器
4. 前端在 `services/api.ts` 中添加对应方法

### 添加新的前端页面

1. 在 `frontend/src/pages/` 下创建页面组件
2. 在 `App.tsx` 中添加路由
3. 在 `Layout.tsx` 的菜单中添加导航项

## 许可证

MIT License
