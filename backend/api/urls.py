from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView, TokenBlacklistView

from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/logout/', TokenBlacklistView.as_view(), name='token_blacklist'),
    path('auth/me/', views.MeView.as_view(), name='me'),

    # Skills & TechStack
    path('skills/', views.SkillListCreateView.as_view(), name='skill-list'),
    path('techstack/', views.TechStackListCreateView.as_view(), name='techstack-list'),

    # Freelancer Profile
    path('profile/', views.FreelancerProfileView.as_view(), name='freelancer-profile'),
    path('profile/<int:user_id>/', views.FreelancerProfileView.as_view(), name='freelancer-profile-detail'),

    # Jobs
    path('jobs/', views.JobListCreateView.as_view(), name='job-list'),
    path('jobs/<int:pk>/', views.JobDetailView.as_view(), name='job-detail'),
    path('jobs/<int:job_id>/applications/', views.JobApplicationsByJobView.as_view(), name='job-applications'),

    # Applications
    path('applications/', views.JobApplicationListCreateView.as_view(), name='application-list'),
    path('applications/<int:pk>/status/', views.ApplicationStatusUpdateView.as_view(), name='application-status'),

    # Notifications
    path('notifications/', views.NotificationListView.as_view(), name='notification-list'),
    path('notifications/mark-read/', views.NotificationMarkReadView.as_view(), name='notification-mark-all-read'),
    path('notifications/<int:pk>/mark-read/', views.NotificationMarkReadView.as_view(), name='notification-mark-read'),

    # Dashboard
    path('dashboard/stats/', views.dashboard_stats, name='dashboard-stats'),
]