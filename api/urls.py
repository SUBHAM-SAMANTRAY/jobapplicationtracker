from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CompanyViewSet, JobApplicationViewSet

class JobTrackerRouter(DefaultRouter):
    def get_api_root_view(self, api_urls=None):
        root_view = super().get_api_root_view(api_urls=api_urls)
        root_view.cls.__name__ = "Job Application Tracker API"
        root_view.cls.__doc__ = "Welcome to the Job Application Tracker API! Manage your companies and applications here."
        return root_view

router = DefaultRouter()
router.get_api_root_view().cls.__name__ = "Job Application Tracker"
router.get_api_root_view().cls.__doc__ = "Welcome to the Job Application Tracker API"

router.register(r'companies', CompanyViewSet)
router.register(r'applications', JobApplicationViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
