from django.db import models


class TestCase(models.Model):

    STATUS_CHOICES = [
        ('NOT_RUN', 'Not Run'),
        ('PASS', 'Pass'),
        ('FAIL', 'Fail'),
    ]

    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
    ]

    title = models.CharField(max_length=200)
    user_input = models.TextField()
    expected_response = models.TextField()
    actual_response = models.TextField(blank=True)
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='NOT_RUN'
    )
    priority = models.CharField(
        max_length=10,
        choices=PRIORITY_CHOICES,
        default='MEDIUM'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


class Bug(models.Model):

    SEVERITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('CRITICAL', 'Critical'),
    ]

    test_case = models.ForeignKey(
        TestCase,
        on_delete=models.CASCADE,
        related_name='bugs'
    )

    description = models.TextField()
    expected_response = models.TextField()
    actual_response = models.TextField()

    severity = models.CharField(
        max_length=10,
        choices=SEVERITY_CHOICES,
        default='MEDIUM'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Bug in {self.test_case.title}"



class ResponseEvaluation(models.Model):

    test_case = models.ForeignKey(
        TestCase,
        on_delete=models.CASCADE,
        related_name='evaluations'
    )

    relevance_score = models.FloatField(default=0)
    correctness_score = models.FloatField(default=0)
    clarity_score = models.FloatField(default=0)
    similarity_score = models.FloatField(default=0)

    overall_score = models.FloatField(default=0)

    evaluation_feedback = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Evaluation for {self.test_case.title}"



class TestExecution(models.Model):

    STATUS_CHOICES = [
        ('PASS', 'Pass'),
        ('FAIL', 'Fail'),
    ]

    test_case = models.ForeignKey(
        TestCase,
        on_delete=models.CASCADE,
        related_name='executions'
    )

    chatbot_version = models.CharField(max_length=50)

    actual_response = models.TextField()

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES
    )

    executed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.test_case.title} - {self.chatbot_version}"