from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Skill, TechStack, FreelancerProfile, Job, JobApplication, Notification


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'username', 'user_type', 'is_active']
    list_filter = ['user_type', 'is_active']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Profile Type', {'fields': ('user_type',)}),
    )


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ['name']


@admin.register(TechStack)
class TechStackAdmin(admin.ModelAdmin):
    list_display = ['name']


@admin.register(FreelancerProfile)
class FreelancerProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'hourly_rate', 'created_at']
    filter_horizontal = ['skills', 'tech_stack']


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ['title', 'recruiter', 'experience_level', 'pay_per_hour', 'is_active', 'created_at']
    list_filter = ['experience_level', 'is_active']
    filter_horizontal = ['required_skills', 'tech_stack']


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = ['freelancer', 'job', 'status', 'applied_at']
    list_filter = ['status']


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'is_read', 'created_at']
    list_filter = ['is_read']