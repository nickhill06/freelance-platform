from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q
from django.core.mail import send_mail

from .models import User, Skill, TechStack, FreelancerProfile, Job, JobApplication, Notification
from .serializers import (
    UserRegisterSerializer, UserSerializer, SkillSerializer, TechStackSerializer,
    FreelancerProfileSerializer, JobSerializer, JobApplicationSerializer, NotificationSerializer
)


# ─── Auth ────────────────────────────────────────────────────────────────────

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = UserRegisterSerializer


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


# ─── Skills & TechStack ───────────────────────────────────────────────────────

class SkillListCreateView(generics.ListCreateAPIView):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


class TechStackListCreateView(generics.ListCreateAPIView):
    queryset = TechStack.objects.all()
    serializer_class = TechStackSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


# ─── Freelancer Profile ───────────────────────────────────────────────────────

class FreelancerProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, user_id=None):
        if user_id:
            try:
                profile = FreelancerProfile.objects.get(user_id=user_id)
            except FreelancerProfile.DoesNotExist:
                return Response({'detail': 'Profile not found.'}, status=404)
        else:
            try:
                profile = request.user.freelancer_profile
            except FreelancerProfile.DoesNotExist:
                return Response({'detail': 'Profile not found.'}, status=404)
        serializer = FreelancerProfileSerializer(profile, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        if hasattr(request.user, 'freelancer_profile'):
            return Response({'detail': 'Profile already exists. Use PUT to update.'}, status=400)
        serializer = FreelancerProfileSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    def put(self, request):
        try:
            profile = request.user.freelancer_profile
        except FreelancerProfile.DoesNotExist:
            return Response({'detail': 'Profile not found.'}, status=404)
        serializer = FreelancerProfileSerializer(
            profile, data=request.data, context={'request': request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def patch(self, request):
        try:
            profile = request.user.freelancer_profile
        except FreelancerProfile.DoesNotExist:
            return Response({'detail': 'Profile not found.'}, status=404)
        serializer = FreelancerProfileSerializer(
            profile, data=request.data, partial=True, context={'request': request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)


# ─── Jobs ─────────────────────────────────────────────────────────────────────

class JobListCreateView(generics.ListCreateAPIView):
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Job.objects.filter(is_active=True)

        if user.user_type == 'recruiter':
            queryset = Job.objects.filter(recruiter=user)

        search = self.request.query_params.get('search', '')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )

        exp_level = self.request.query_params.get('experience_level', '')
        if exp_level:
            queryset = queryset.filter(experience_level=exp_level)

        sort_by = self.request.query_params.get('sort_by', '-created_at')
        allowed_sorts = ['created_at', '-created_at', 'pay_per_hour', '-pay_per_hour']
        if sort_by in allowed_sorts:
            queryset = queryset.order_by(sort_by)

        return queryset

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def perform_create(self, serializer):
        serializer.save(recruiter=self.request.user)


class JobDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def update(self, request, *args, **kwargs):
        job = self.get_object()
        if job.recruiter != request.user:
            return Response({'detail': 'Not authorized.'}, status=403)
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        job = self.get_object()
        if job.recruiter != request.user:
            return Response({'detail': 'Not authorized.'}, status=403)
        return super().destroy(request, *args, **kwargs)


# ─── Applications ─────────────────────────────────────────────────────────────

class JobApplicationListCreateView(generics.ListCreateAPIView):
    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'freelancer':
            return JobApplication.objects.filter(freelancer=user).select_related('job', 'freelancer')
        return JobApplication.objects.none()

    def perform_create(self, serializer):
        application = serializer.save()
        Notification.objects.create(
            user=application.job.recruiter,
            title="New Application Received",
            message=f"{application.freelancer.get_full_name() or application.freelancer.email} applied for '{application.job.title}'.",
            related_application=application,
        )
        try:
            send_mail(
                subject=f"New Application: {application.job.title}",
                message=f"{application.freelancer.email} has applied for your job '{application.job.title}'.",
                from_email='noreply@freelanceplatform.com',
                recipient_list=[application.job.recruiter.email],
                fail_silently=True,
            )
        except Exception:
            pass


class JobApplicationsByJobView(generics.ListAPIView):
    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        job_id = self.kwargs['job_id']
        user = self.request.user
        if user.user_type != 'recruiter':
            return JobApplication.objects.none()
        return JobApplication.objects.filter(
            job_id=job_id, job__recruiter=user
        ).select_related('freelancer', 'job')


class ApplicationStatusUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        try:
            application = JobApplication.objects.get(pk=pk)
        except JobApplication.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=404)

        if application.job.recruiter != request.user:
            return Response({'detail': 'Not authorized.'}, status=403)

        new_status = request.data.get('status')
        if new_status not in ['accepted', 'rejected']:
            return Response({'detail': 'Invalid status. Use accepted or rejected.'}, status=400)

        application.status = new_status
        application.save()

        action = "accepted" if new_status == "accepted" else "rejected"
        Notification.objects.create(
            user=application.freelancer,
            title=f"Application {action.capitalize()}",
            message=f"Your application for '{application.job.title}' has been {action}.",
            related_application=application,
        )

        try:
            send_mail(
                subject=f"Application Update: {application.job.title}",
                message=f"Your application for '{application.job.title}' has been {action}.",
                from_email='noreply@freelanceplatform.com',
                recipient_list=[application.freelancer.email],
                fail_silently=True,
            )
        except Exception:
            pass

        serializer = JobApplicationSerializer(application, context={'request': request})
        return Response(serializer.data)


# ─── Notifications ────────────────────────────────────────────────────────────

class NotificationListView(generics.ListAPIView):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)


class NotificationMarkReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk=None):
        if pk:
            Notification.objects.filter(pk=pk, user=request.user).update(is_read=True)
        else:
            Notification.objects.filter(user=request.user).update(is_read=True)
        return Response({'detail': 'Marked as read.'})


# ─── Dashboard Stats ──────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dashboard_stats(request):
    user = request.user
    if user.user_type == 'recruiter':
        total_jobs = Job.objects.filter(recruiter=user).count()
        active_jobs = Job.objects.filter(recruiter=user, is_active=True).count()
        total_applications = JobApplication.objects.filter(job__recruiter=user).count()
        pending = JobApplication.objects.filter(job__recruiter=user, status='applied').count()
        return Response({
            'total_jobs': total_jobs,
            'active_jobs': active_jobs,
            'total_applications': total_applications,
            'pending_applications': pending,
        })
    else:
        total_applied = JobApplication.objects.filter(freelancer=user).count()
        accepted = JobApplication.objects.filter(freelancer=user, status='accepted').count()
        rejected = JobApplication.objects.filter(freelancer=user, status='rejected').count()
        pending = JobApplication.objects.filter(freelancer=user, status='applied').count()
        return Response({
            'total_applied': total_applied,
            'accepted': accepted,
            'rejected': rejected,
            'pending': pending,
        })