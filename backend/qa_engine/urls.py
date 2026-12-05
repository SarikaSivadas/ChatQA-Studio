from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    health_check,
    TestCaseViewSet,
    BugViewSet,
    chatbot_simulator,
    run_automated_tests,
    test_report,
    evaluate_response,
    TestExecutionViewSet,
    compare_versions
)


router = DefaultRouter()
router.register('testcases', TestCaseViewSet, basename='testcase')
router.register('bugs', BugViewSet, basename='bug')
router.register('executions', TestExecutionViewSet, basename='execution')

urlpatterns = [
    path('health/', health_check, name='health_check'),
    path('', include(router.urls)),
    path('evaluate-response/', evaluate_response, name='evaluate_response'),
    path('chatbot/', chatbot_simulator, name='chatbot_simulator'),
    path('run-tests/', run_automated_tests, name='run_automated_tests'),
    path('test-report/', test_report, name='test_report'),
    path('compare-versions/', compare_versions, name='compare_versions'),
]