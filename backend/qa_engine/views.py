from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import viewsets


from .models import TestCase, Bug, ResponseEvaluation, TestExecution
from .serializers import (
    TestCaseSerializer,
    BugSerializer,
    ResponseEvaluationSerializer,
    TestExecutionSerializer
)
import re
from difflib import SequenceMatcher


@api_view(['GET'])
def health_check(request):
    return Response({
        "status": "success",
        "message": "ChatQA Studio backend is running!",
        "version": "1.0.0"
    })


class TestCaseViewSet(viewsets.ModelViewSet):
    queryset = TestCase.objects.all().order_by('-created_at')
    serializer_class = TestCaseSerializer


class BugViewSet(viewsets.ModelViewSet):
    queryset = Bug.objects.all().order_by('-created_at')
    serializer_class = BugSerializer



def generate_bot_response(user_message):

    message = user_message.strip().lower()

    if message in ['hello', 'hi', 'hey', 'hi there']:
        return "Hello! Welcome to ChatQA Studio. How can I help you today?"

    elif message == 'bye':
        return "Goodbye! Have a great day!"

    else:
        return "I'm sorry, I didn't understand that. Could you please clarify?"


def normalize_text(text):
    return re.sub(r'[^a-z0-9\s]', '', text.lower()).strip()


def calculate_similarity(expected, actual):
    expected = normalize_text(expected)
    actual = normalize_text(actual)

    score = SequenceMatcher(None, expected, actual).ratio()

    return round(score * 100, 2)


def calculate_relevance(expected, actual):
    expected_words = set(normalize_text(expected).split())
    actual_words = set(normalize_text(actual).split())

    if not expected_words:
        return 0

    matching_words = expected_words.intersection(actual_words)

    score = len(matching_words) / len(expected_words)

    return round(score * 100, 2)


def calculate_correctness(expected, actual):
    if normalize_text(expected) == normalize_text(actual):
        return 100

    return calculate_similarity(expected, actual)


def calculate_clarity(actual):
    words = actual.split()

    if not words:
        return 0

    if len(words) <= 2:
        return 50

    return 100

def generate_evaluation_feedback(
    relevance, correctness, clarity, similarity
):

    feedback = []

    if relevance >= 80:
        feedback.append("Relevance: Response is highly relevant.")
    elif relevance >= 50:
        feedback.append("Relevance: Response is partially relevant.")
    else:
        feedback.append("Relevance: Response has low relevance.")

    if correctness >= 80:
        feedback.append("Correctness: Strong text match.")
    elif correctness >= 50:
        feedback.append("Correctness: Partial text match.")
    else:
        feedback.append("Correctness: Poor text match.")

    if clarity >= 80:
        feedback.append("Clarity: Response is clear based on the basic length check.")
    else:
        feedback.append("Clarity: Response may need improvement.")

    if similarity >= 80:
        feedback.append("Similarity: Very high similarity.")
    elif similarity >= 50:
        feedback.append("Similarity: Moderate similarity.")
    else:
        feedback.append("Similarity: Low similarity.")

    return " ".join(feedback)



@api_view(['POST'])
def chatbot_simulator(request):

    user_message = request.data.get('message', '')

    if not isinstance(user_message, str) or not user_message.strip():
        return Response({
            "status": "error",
            "message": "Please enter a message."
        }, status=400)

    bot_response = generate_bot_response(user_message)

    return Response({
        "user_message": user_message,
        "bot_response": bot_response
    })




@api_view(['POST'])
def run_automated_tests(request):

    test_cases = TestCase.objects.all()
    chatbot_version = request.data.get('chatbot_version', 'v1.0')

    results = []
    bugs_detected = 0

    for test_case in test_cases:

        actual_response = generate_bot_response(test_case.user_input)

        if actual_response == test_case.expected_response:
            test_case.status = 'PASS'
            result = 'PASS'

            # Close existing bug records for this test case
            Bug.objects.filter(test_case=test_case).delete()

        else:
            test_case.status = 'FAIL'
            result = 'FAIL'

            # Check whether a bug already exists for this test case
            existing_bug = Bug.objects.filter(
                test_case=test_case
            ).first()

            if existing_bug:
                # Update the existing bug instead of creating a duplicate
                existing_bug.description = (
                    f"Expected response did not match actual response "
                    f"for '{test_case.title}'."
                )
                existing_bug.expected_response = test_case.expected_response
                existing_bug.actual_response = actual_response
                existing_bug.severity = 'HIGH'
                existing_bug.save()

            else:
                # Create a new bug only if one does not already exist
                Bug.objects.create(
                    test_case=test_case,
                    description=(
                        f"Expected response did not match actual response "
                        f"for '{test_case.title}'."
                    ),
                    expected_response=test_case.expected_response,
                    actual_response=actual_response,
                    severity='HIGH'
                )

            bugs_detected += 1

        test_case.actual_response = actual_response
        test_case.save()

        TestExecution.objects.create(
            test_case=test_case,
            chatbot_version=chatbot_version,
            actual_response=actual_response,
            status=result
        )

        results.append({
            "test_case": test_case.title,
            "input": test_case.user_input,
            "expected_response": test_case.expected_response,
            "actual_response": actual_response,
            "status": result
        })

    return Response({
        "total_tests": len(results),
        "bugs_detected": bugs_detected,
        "results": results
    })


@api_view(['GET'])
def test_report(request):

    total_tests = TestCase.objects.count()

    passed_tests = TestCase.objects.filter(status='PASS').count()

    failed_tests = TestCase.objects.filter(status='FAIL').count()

    not_run_tests = TestCase.objects.filter(status='NOT_RUN').count()

    if total_tests > 0:
        pass_percentage = round((passed_tests / total_tests) * 100, 2)
    else:
        pass_percentage = 0

    return Response({
        "total_tests": total_tests,
        "passed_tests": passed_tests,
        "failed_tests": failed_tests,
        "not_run_tests": not_run_tests,
        "pass_percentage": pass_percentage
    })


@api_view(['POST'])
def evaluate_response(request):

    test_case_id = request.data.get('test_case_id')

    if not test_case_id:
        return Response(
            {"error": "test_case_id is required"},
            status=400
        )

    try:
        test_case = TestCase.objects.get(id=test_case_id)
    except TestCase.DoesNotExist:
        return Response(
            {"error": "Test case not found"},
            status=404
        )

    actual_response = request.data.get(
        'actual_response',
        test_case.actual_response
    )

    expected_response = test_case.expected_response

    relevance = calculate_relevance(
        expected_response, actual_response
    )

    correctness = calculate_correctness(
        expected_response, actual_response
    )

    clarity = calculate_clarity(actual_response)

    similarity = calculate_similarity(
        expected_response, actual_response
    )

    overall = round(
        (relevance + correctness + clarity + similarity) / 4,
        2
    )

    feedback = generate_evaluation_feedback(
    relevance,
    correctness,
    clarity,
    similarity
    )


    evaluation = ResponseEvaluation.objects.create(
        test_case=test_case,
        relevance_score=relevance,
        correctness_score=correctness,
        clarity_score=clarity,
        similarity_score=similarity,
        overall_score=overall,
        evaluation_feedback=feedback
    )

    serializer = ResponseEvaluationSerializer(evaluation)

    return Response(serializer.data, status=201)


class TestExecutionViewSet(viewsets.ReadOnlyModelViewSet):

    queryset = TestExecution.objects.all().order_by('-executed_at')

    serializer_class = TestExecutionSerializer


@api_view(['POST'])
def compare_versions(request):

    version_a = request.data.get('version_a')
    version_b = request.data.get('version_b')

    if not version_a or not version_b:
        return Response(
            {"error": "Both versions are required."},
            status=400
        )

    if version_a == version_b:
        return Response(
            {"error": "Please provide two different versions."},
            status=400
        )

    executions_a = TestExecution.objects.filter(
        chatbot_version=version_a
    ).order_by('-executed_at')

    executions_b = TestExecution.objects.filter(
        chatbot_version=version_b
    ).order_by('-executed_at')

    results_a = {}

    for execution in executions_a:
        if execution.test_case_id not in results_a:
            results_a[execution.test_case_id] = execution

    results_b = {}

    for execution in executions_b:
        if execution.test_case_id not in results_b:
            results_b[execution.test_case_id] = execution

    common_ids = set(results_a) & set(results_b)

    comparison = []

    for test_id in common_ids:

        old_result = results_a[test_id].status
        new_result = results_b[test_id].status

        if old_result == 'PASS' and new_result == 'FAIL':
            change = 'REGRESSION'

        elif old_result == 'FAIL' and new_result == 'PASS':
            change = 'IMPROVED'

        elif old_result == 'PASS' and new_result == 'PASS':
            change = 'STILL_PASSING'

        else:
            change = 'STILL_FAILING'

        comparison.append({
            "test_case_id": test_id,
            "test_case": results_a[test_id].test_case.title,
            "old_status": old_result,
            "new_status": new_result,
            "change": change
        })

    return Response({
        "version_a": version_a,
        "version_b": version_b,
        "compared_tests": len(comparison),
        "regressions": sum(
            1 for item in comparison
            if item['change'] == 'REGRESSION'
        ),
        "improved": sum(
            1 for item in comparison
            if item['change'] == 'IMPROVED'
        ),
        "results": comparison
    })
