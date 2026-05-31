#!/bin/bash

# Start nginx
nginx

# Navigate to backend directory
cd /app/backend

# Run migrations
python manage.py migrate --noinput

# Collect static files
python manage.py collectstatic --noinput

# Create default admin user if not exists
python manage.py shell << EOF
from django.contrib.auth import get_user_model
User = get_user_model()

# Create admin user
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    print('Admin user created: admin / admin123')

# Create organizer user
if not User.objects.filter(username='organizer').exists():
    organizer = User.objects.create_user('organizer', 'organizer@example.com', 'organizer123', role='organizer', company_name='展会组织方')
    print('Organizer user created: organizer / organizer123')

# Create exhibitor user
if not User.objects.filter(username='exhibitor').exists():
    exhibitor = User.objects.create_user('exhibitor', 'exhibitor@example.com', 'exhibitor123', role='exhibitor', company_name='测试展商公司')
    print('Exhibitor user created: exhibitor / exhibitor123')

# Create constructor user
if not User.objects.filter(username='constructor').exists():
    constructor = User.objects.create_user('constructor', 'constructor@example.com', 'constructor123', role='constructor', company_name='搭建服务商')
    print('Constructor user created: constructor / constructor123')

print('Default users created successfully!')
EOF

# Create seed data
python manage.py shell << EOF
from django.utils import timezone
from datetime import timedelta, date
from apps.users.models import User
from apps.exhibitions.models import Exhibition, ExhibitionPhase
from apps.exhibitors.models import Exhibitor
from apps.booths.models import Booth
from apps.services.models import ServiceCategory
from apps.documents.models import DocumentTemplate

# Get users
organizer = User.objects.filter(username='organizer').first()
exhibitor_user = User.objects.filter(username='exhibitor').first()

if organizer and not Exhibition.objects.filter(code='EX2024001').exists():
    # Create exhibition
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
    
    # Create phases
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
    
    print(f'Exhibition created: {exhibition.name}')
    
    # Create booths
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
    
    print('Booths created')

# Create exhibitor profile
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
        print(f'Exhibitor created: {exhibitor.company_name}')

# Create service categories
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

print('Service categories created')

# Create document templates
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

print('Document templates created')
print('Seed data created successfully!')
EOF

# Start Django development server
exec gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 4 --threads 2
