from rest_framework import serializers
from .models import TestCase, Bug, ResponseEvaluation, TestExecution


class TestCaseSerializer(serializers.ModelSerializer):

    class Meta:
        model = TestCase
        fields = '__all__'


class BugSerializer(serializers.ModelSerializer):

    class Meta:
        model = Bug
        fields = '__all__'


class ResponseEvaluationSerializer(serializers.ModelSerializer):

    class Meta:
        model = ResponseEvaluation
        fields = '__all__'


class TestExecutionSerializer(serializers.ModelSerializer):

    class Meta:
        model = TestExecution
        fields = '__all__'