#!/bin/bash

# 会展展商服务与搭建进度系统 - 本地启动脚本

echo "========================================="
echo "会展展商服务与搭建进度系统 - 本地启动"
echo "========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查 Python
echo -e "${YELLOW}检查 Python 环境...${NC}"
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}错误: 未找到 Python3，请先安装 Python 3.11+${NC}"
    exit 1
fi

PYTHON_VERSION=$(python3 --version | cut -d' ' -f2)
echo -e "${GREEN}Python 版本: $PYTHON_VERSION${NC}"

# 检查 Node.js
echo -e "${YELLOW}检查 Node.js 环境...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}错误: 未找到 Node.js，请先安装 Node.js 18+${NC}"
    exit 1
fi

NODE_VERSION=$(node --version)
echo -e "${GREEN}Node.js 版本: $NODE_VERSION${NC}"

# 启动后端
echo ""
echo -e "${YELLOW}=========================================${NC}"
echo -e "${YELLOW}启动后端服务...${NC}"
echo -e "${YELLOW}=========================================${NC}"
cd backend

# 创建虚拟环境（如果不存在）
if [ ! -d "venv" ]; then
    echo "创建 Python 虚拟环境..."
    python3 -m venv venv
fi

# 激活虚拟环境
echo "激活虚拟环境..."
source venv/bin/activate

# 安装依赖
echo "安装后端依赖..."
pip install -q -r requirements.txt

# 运行迁移
echo "运行数据库迁移..."
python manage.py migrate --noinput

# 收集静态文件
echo "收集静态文件..."
python manage.py collectstatic --noinput 2>/dev/null || true

# 创建默认用户和数据
echo "创建默认用户和测试数据..."
python manage.py shell << 'EOF'
from django.contrib.auth import get_user_model
User = get_user_model()

# 创建 admin 用户
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    print('✓ 管理员账号: admin / admin123')

# 创建 organizer 用户
if not User.objects.filter(username='organizer').exists():
    User.objects.create_user('organizer', 'organizer@example.com', 'organizer123', role='organizer', company_name='展会组织方')
    print('✓ 组织者账号: organizer / organizer123')

# 创建 exhibitor 用户
if not User.objects.filter(username='exhibitor').exists():
    User.objects.create_user('exhibitor', 'exhibitor@example.com', 'exhibitor123', role='exhibitor', company_name='测试展商公司')
    print('✓ 展商账号: exhibitor / exhibitor123')

# 创建 constructor 用户
if not User.objects.filter(username='constructor').exists():
    User.objects.create_user('constructor', 'constructor@example.com', 'constructor123', role='constructor', company_name='搭建服务商')
    print('✓ 搭建商账号: constructor / constructor123')

print('\n默认用户创建完成！')
EOF

# 创建种子数据
python manage.py shell << 'EOF'
from datetime import timedelta, date
from apps.users.models import User
from apps.exhibitions.models import Exhibition, ExhibitionPhase
from apps.exhibitors.models import Exhibitor
from apps.booths.models import Booth
from apps.services.models import ServiceCategory
from apps.documents.models import DocumentTemplate

# 获取用户
organizer = User.objects.filter(username='organizer').first()
exhibitor_user = User.objects.filter(username='exhibitor').first()

if organizer and not Exhibition.objects.filter(code='EX2024001').exists():
    # 创建展会
    today = date.today()
    exhibition = Exhibition.objects.create(
        name='2024国际科技展览会',
        code='EX2024001',
        description='年度最大规模科技展览，汇聚全球顶尖科技企业',
        location='上海',
        venue='上海新国际博览中心',
        start_date=today + timedelta(days=30),
        end_date=today + timedelta(days=35),
        setup_start_date=today + timedelta(days=25),
        setup_end_date=today + timedelta(days=29),
        teardown_date=today + timedelta(days=36),
        status='registration',
        max_booths=100,
        organizer=organizer
    )
    
    # 创建阶段
    ExhibitionPhase.objects.create(
        exhibition=exhibition,
        name='展商报名',
        description='展商报名阶段',
        start_date=today - timedelta(days=30),
        end_date=today + timedelta(days=10),
        sort_order=1
    )
    ExhibitionPhase.objects.create(
        exhibition=exhibition,
        name='展位搭建',
        description='展位搭建阶段',
        start_date=today + timedelta(days=25),
        end_date=today + timedelta(days=29),
        sort_order=2
    )
    ExhibitionPhase.objects.create(
        exhibition=exhibition,
        name='展会进行',
        description='展会正式开展',
        start_date=today + timedelta(days=30),
        end_date=today + timedelta(days=35),
        sort_order=3
    )
    
    print(f'✓ 创建展会: {exhibition.name}')
    
    # 创建展位
    for i in range(1, 21):
        Booth.objects.create(
            exhibition=exhibition,
            booth_number=f'A{i:03d}',
            booth_type='standard' if i <= 15 else 'premium',
            length=3,
            width=3,
            height=2.5,
            floor=1,
            area_number='A区',
            status='available',
            base_price=5000 if i <= 15 else 8000,
            has_electricity=True,
            has_internet=True
        )
    
    print('✓ 创建 20 个展位')

# 创建展商档案
if exhibitor_user and exhibition:
    if not Exhibitor.objects.filter(user=exhibitor_user, exhibition=exhibition).exists():
        exhibitor = Exhibitor.objects.create(
            exhibition=exhibition,
            user=exhibitor_user,
            company_name='测试展商公司',
            company_type='manufacturer',
            business_license='91310000XXXXXXXXXX',
            contact_name='张三',
            contact_phone='13800138000',
            contact_email='contact@test.com',
            company_address='上海市浦东新区测试路123号',
            company_introduction='专注于科技产品研发的高科技企业',
            products_description='智能家居、物联网设备',
            status='approved'
        )
        print(f'✓ 创建展商: {exhibitor.company_name}')

# 创建服务类别
service_categories = [
    ('electricity', '电力服务', '展位电力供应服务', 500),
    ('water', '供水服务', '展位供水服务', 300),
    ('internet', '网络服务', '展位网络接入服务', 200),
    ('cleaning', '清洁服务', '展位清洁服务', 150),
    ('security', '安保服务', '展位安保服务', 400),
]

for code, name, desc, price in service_categories:
    if not ServiceCategory.objects.filter(code=code).exists():
        ServiceCategory.objects.create(
            name=name,
            code=code,
            description=desc,
            base_price=price,
            is_active=True
        )

print('✓ 创建服务类别')

# 创建资料模板
document_templates = [
    ('营业执照', '企业营业执照扫描件', True),
    ('展品清单', '参展展品详细清单', True),
    ('搭建方案', '展位搭建设计方案', True),
    ('保险证明', '展会责任险保单', True),
]

for name, desc, required in document_templates:
    if not DocumentTemplate.objects.filter(name=name).exists():
        DocumentTemplate.objects.create(
            name=name,
            description=desc,
            required=required,
            allowed_extensions='pdf,jpg,png,doc,docx',
            max_file_size=10
        )

print('✓ 创建资料模板')
print('\n✓ 种子数据创建完成！')
EOF

# 启动 Django 服务（后台运行）
echo ""
echo "启动 Django 开发服务器 (端口: 8000)..."
python manage.py runserver 0.0.0.0:8000 &
BACKEND_PID=$!
echo -e "${GREEN}后端服务 PID: $BACKEND_PID${NC}"

cd ..

# 启动前端
echo ""
echo -e "${YELLOW}=========================================${NC}"
echo -e "${YELLOW}启动前端服务...${NC}"
echo -e "${YELLOW}=========================================${NC}"
cd frontend

# 安装依赖（如果不存在）
if [ ! -d "node_modules" ]; then
    echo "安装前端依赖..."
    npm install
fi

echo "启动前端开发服务器 (端口: 3000)..."
npm run dev &
FRONTEND_PID=$!
echo -e "${GREEN}前端服务 PID: $FRONTEND_PID${NC}"

cd ..

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}服务启动成功！${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo "访问地址:"
echo "  - 前端页面: http://localhost:3000"
echo "  - API 接口: http://localhost:8000/api/"
echo "  - Django Admin: http://localhost:8000/admin/"
echo ""
echo "测试账号:"
echo "  - 管理员: admin / admin123"
echo "  - 组织者: organizer / organizer123"
echo "  - 展商: exhibitor / exhibitor123"
echo "  - 搭建商: constructor / constructor123"
echo ""
echo "按 Ctrl+C 停止服务"
echo ""

# 等待用户中断
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait
