import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'job_tracker.settings')
django.setup()

from api.models import Company, JobApplication
import datetime

def seed():
    print("Seeding data...")
    Company.objects.all().delete()
    JobApplication.objects.all().delete()

    c1 = Company.objects.create(name="Tech Corp", website="https://techcorp.com", location="San Francisco")
    c2 = Company.objects.create(name="Biz Inc", website="https://bizinc.com", location="New York")

    print(f"Created companies: {c1.name}, {c2.name}")

    JobApplication.objects.create(
        company=c1,
        role="Backend Engineer",
        status="APPLIED",
        applied_date=datetime.date.today(),
        notes="Applied via referral."
    )
    JobApplication.objects.create(
        company=c2,
        role="Frontend Developer",
        status="INTERVIEWING",
        applied_date=datetime.date.today(),
        notes="First round interview scheduled."
    )

    print("Created job applications.")

if __name__ == '__main__':
    seed()
