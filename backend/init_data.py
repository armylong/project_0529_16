import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.exhibitions.models import Exhibition, ExhibitionPhase
from apps.booths.models import Booth
from apps.services.models import ServiceCategory
from datetime import datetime, timedelta

User = get_user_model()

def create_test_data():
    print("开始创建测试数据...")
    
    admin_user, created = User.objects.get_or_create(
        username='admin',
        defaults={
            'email': 'admin@example.com',
            'is_staff': True,
            'is_superuser': True,
            'role': 'admin',
        }
    )
    if created:
        admin_user.set_password('admin123')
        admin_user.save()
        print(f"创建管理员用户: admin / admin123")
    
    test_user, created = User.objects.get_or_create(
        username='test',
        defaults={
            'email': 'test@example.com',
            'role': 'organizer',
        }
    )
    if created:
        test_user.set_password('test123')
        test_user.save()
        print(f"创建测试用户: test / test123")
    
    organizer_user, created = User.objects.get_or_create(
        username='organizer',
        defaults={
            'email': 'organizer@example.com',
            'role': 'organizer',
        }
    )
    if created:
        organizer_user.set_password('organizer123')
        organizer_user.save()
        print(f"创建组织者用户: organizer / organizer123")
    
    exhibition, created = Exhibition.objects.get_or_create(
        code='EXPO2024',
        defaults={
            'name': '2024国际科技博览会',
            'description': '2024年度国际科技博览会，展示最新科技成果',
            'location': '北京国际展览中心',
            'venue': 'A馆',
            'start_date': datetime.now().date() + timedelta(days=30),
            'end_date': datetime.now().date() + timedelta(days=35),
            'setup_start_date': datetime.now().date() + timedelta(days=20),
            'setup_end_date': datetime.now().date() + timedelta(days=28),
            'teardown_date': datetime.now().date() + timedelta(days=36),
            'status': 'published',
            'max_booths': 200,
            'organizer': organizer_user,
        }
    )
    if created:
        print(f"创建展会: {exhibition.name}")
    
    phases_data = [
        {'name': '报名阶段', 'start_date': datetime.now().date(), 'end_date': datetime.now().date() + timedelta(days=15), 'sort_order': 1},
        {'name': '审核阶段', 'start_date': datetime.now().date() + timedelta(days=16), 'end_date': datetime.now().date() + timedelta(days=20), 'sort_order': 2},
        {'name': '搭建阶段', 'start_date': datetime.now().date() + timedelta(days=20), 'end_date': datetime.now().date() + timedelta(days=28), 'sort_order': 3},
        {'name': '展览阶段', 'start_date': datetime.now().date() + timedelta(days=30), 'end_date': datetime.now().date() + timedelta(days=35), 'sort_order': 4},
        {'name': '撤展阶段', 'start_date': datetime.now().date() + timedelta(days=36), 'end_date': datetime.now().date() + timedelta(days=38), 'sort_order': 5},
    ]
    
    for phase_data in phases_data:
        phase, created = ExhibitionPhase.objects.get_or_create(
            exhibition=exhibition,
            name=phase_data['name'],
            defaults=phase_data
        )
        if created:
            print(f"创建展会阶段: {phase.name}")
    
    booths_data = [
        {'booth_number': 'A001', 'booth_type': 'standard', 'length': 10, 'width': 10, 'base_price': 50000, 'status': 'available'},
        {'booth_number': 'A002', 'booth_type': 'standard', 'length': 12, 'width': 10, 'base_price': 60000, 'status': 'available'},
        {'booth_number': 'A003', 'booth_type': 'standard', 'length': 8, 'width': 10, 'base_price': 40000, 'status': 'available'},
        {'booth_number': 'B001', 'booth_type': 'premium', 'length': 9, 'width': 10, 'base_price': 55000, 'status': 'available'},
        {'booth_number': 'B002', 'booth_type': 'premium', 'length': 11, 'width': 10, 'base_price': 65000, 'status': 'available'},
        {'booth_number': 'C001', 'booth_type': 'standard', 'length': 5, 'width': 10, 'base_price': 25000, 'status': 'available'},
        {'booth_number': 'C002', 'booth_type': 'standard', 'length': 5, 'width': 10, 'base_price': 25000, 'status': 'available'},
    ]
    
    for booth_data in booths_data:
        booth, created = Booth.objects.get_or_create(
            exhibition=exhibition,
            booth_number=booth_data['booth_number'],
            defaults=booth_data
        )
        if created:
            print(f"创建展位: {booth.booth_number}")
    
    categories_data = [
        {'name': '电力服务', 'code': 'ELEC001', 'description': '展位电力供应服务', 'base_price': 1000},
        {'name': '网络服务', 'code': 'NET001', 'description': '展位网络接入服务', 'base_price': 500},
        {'name': '清洁服务', 'code': 'CLEAN001', 'description': '展位清洁服务', 'base_price': 300},
        {'name': '安保服务', 'code': 'SEC001', 'description': '展位安保服务', 'base_price': 800},
        {'name': '翻译服务', 'code': 'TRANS001', 'description': '专业翻译服务', 'base_price': 2000},
    ]
    
    for category_data in categories_data:
        category, created = ServiceCategory.objects.get_or_create(
            code=category_data['code'],
            defaults=category_data
        )
        if created:
            print(f"创建服务类别: {category.name}")
    
    print("\n测试数据创建完成！")
    print("=" * 50)
    print("测试账号:")
    print("  管理员: admin / admin123")
    print("  测试用户: test / test123")
    print("  组织者: organizer / organizer123")
    print("=" * 50)

if __name__ == '__main__':
    create_test_data()
