from django.contrib import admin
from .models import TestCase, Bug, ResponseEvaluation, TestExecution


@admin.register(TestCase)
class TestCaseAdmin(admin.ModelAdmin):
    list_display = ('title', 'status', 'priority', 'created_at')
    list_filter = ('status', 'priority')
    search_fields = ('title', 'user_input')
    ordering = ('-created_at',)

@admin.register(Bug)
class BugAdmin(admin.ModelAdmin):

    list_display = ('test_case', 'severity', 'created_at')

    list_filter = ('severity',)

    search_fields = ('description', 'test_case__title')

    ordering = ('-created_at',)

@admin.register(ResponseEvaluation)
class ResponseEvaluationAdmin(admin.ModelAdmin):

    list_display = (
        'test_case',
        'relevance_score',
        'correctness_score',
        'clarity_score',
        'similarity_score',
        'overall_score',
        'created_at'
    )

    list_filter = ('created_at',)

    search_fields = ('test_case__title',)

    ordering = ('-created_at',)


@admin.register(TestExecution)
class TestExecutionAdmin(admin.ModelAdmin):

    list_display = (
        'test_case',
        'chatbot_version',
        'status',
        'executed_at'
    )

    list_filter = ('chatbot_version', 'status')

    search_fields = ('test_case__title',)

    ordering = ('-executed_at',)