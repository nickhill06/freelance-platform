from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User, Skill, TechStack, FreelancerProfile, Job, JobApplication, Notification


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ['id', 'name']


class TechStackSerializer(serializers.ModelSerializer):
    class Meta:
        model = TechStack
        fields = ['id', 'name']


class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'password2', 'user_type', 'first_name', 'last_name']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'user_type', 'first_name', 'last_name']


class FreelancerProfileSerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, read_only=True)
    tech_stack = TechStackSerializer(many=True, read_only=True)
    skill_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Skill.objects.all(), write_only=True, source='skills', required=False
    )
    tech_stack_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=TechStack.objects.all(), write_only=True, source='tech_stack', required=False
    )
    user = UserSerializer(read_only=True)

    class Meta:
        model = FreelancerProfile
        fields = [
            'id', 'user', 'education', 'experience', 'skills', 'tech_stack',
            'skill_ids', 'tech_stack_ids', 'bio', 'hourly_rate', 'created_at', 'updated_at'
        ]

    def create(self, validated_data):
        skills = validated_data.pop('skills', [])
        tech_stack = validated_data.pop('tech_stack', [])
        profile = FreelancerProfile.objects.create(**validated_data)
        profile.skills.set(skills)
        profile.tech_stack.set(tech_stack)
        return profile

    def update(self, instance, validated_data):
        skills = validated_data.pop('skills', None)
        tech_stack = validated_data.pop('tech_stack', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if skills is not None:
            instance.skills.set(skills)
        if tech_stack is not None:
            instance.tech_stack.set(tech_stack)
        return instance


class JobSerializer(serializers.ModelSerializer):
    required_skills = SkillSerializer(many=True, read_only=True)
    tech_stack = TechStackSerializer(many=True, read_only=True)
    skill_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Skill.objects.all(), write_only=True, source='required_skills', required=False
    )
    tech_stack_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=TechStack.objects.all(), write_only=True, source='tech_stack', required=False
    )
    recruiter = UserSerializer(read_only=True)
    application_count = serializers.SerializerMethodField()
    user_application_status = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            'id', 'recruiter', 'title', 'description', 'required_skills', 'tech_stack',
            'skill_ids', 'tech_stack_ids', 'pay_per_hour', 'experience_level',
            'is_active', 'created_at', 'updated_at', 'application_count', 'user_application_status'
        ]

    def get_application_count(self, obj):
        return obj.applications.count()

    def get_user_application_status(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated and request.user.user_type == 'freelancer':
            app = obj.applications.filter(freelancer=request.user).first()
            return app.status if app else None
        return None

    def create(self, validated_data):
        skills = validated_data.pop('required_skills', [])
        tech_stack = validated_data.pop('tech_stack', [])
        job = Job.objects.create(**validated_data)
        job.required_skills.set(skills)
        job.tech_stack.set(tech_stack)
        return job

    def update(self, instance, validated_data):
        skills = validated_data.pop('required_skills', None)
        tech_stack = validated_data.pop('tech_stack', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if skills is not None:
            instance.required_skills.set(skills)
        if tech_stack is not None:
            instance.tech_stack.set(tech_stack)
        return instance


class JobApplicationSerializer(serializers.ModelSerializer):
    job = JobSerializer(read_only=True)
    job_id = serializers.PrimaryKeyRelatedField(queryset=Job.objects.all(), write_only=True, source='job')
    freelancer = UserSerializer(read_only=True)

    class Meta:
        model = JobApplication
        fields = ['id', 'job', 'job_id', 'freelancer', 'applied_at', 'status', 'cover_letter']
        read_only_fields = ['status', 'applied_at', 'freelancer']

    def validate(self, attrs):
        request = self.context['request']
        job = attrs.get('job')
        if JobApplication.objects.filter(job=job, freelancer=request.user).exists():
            raise serializers.ValidationError("You have already applied to this job.")
        return attrs

    def create(self, validated_data):
        validated_data['freelancer'] = self.context['request'].user
        return super().create(validated_data)


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'is_read', 'created_at', 'related_application']