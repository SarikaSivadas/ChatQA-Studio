
const API_BASE_URL = 'http://127.0.0.1:8000/api';

export async function getTestCases() {
  const response = await fetch(`${API_BASE_URL}/testcases/`);

  if (!response.ok) {
    throw new Error('Failed to fetch test cases');
  }

  return response.json();
}

export async function getBugs() {
  const response = await fetch(`${API_BASE_URL}/bugs/`);

  if (!response.ok) {
    throw new Error('Failed to fetch bugs');
  }

  return response.json();
}

export async function getExecutions() {
  const response = await fetch(`${API_BASE_URL}/executions/`);

  if (!response.ok) {
    throw new Error('Failed to fetch test executions');
  }

  return response.json();
}



export async function createTestCase(testCase) {
  const response = await fetch(`${API_BASE_URL}/testcases/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(testCase),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(JSON.stringify(errorData))
  }

  return response.json()
}


export async function compareVersions(versionA, versionB) {
  const response = await fetch(`${API_BASE_URL}/compare-versions/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      version_a: versionA,
      version_b: versionB,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(JSON.stringify(errorData))
  }

  return response.json()
}

export async function evaluateResponse(testCaseId) {
  const response = await fetch(`${API_BASE_URL}/evaluate-response/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      test_case_id: testCaseId,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(JSON.stringify(errorData))
  }

  return response.json()
}


export async function runAutomatedTests(chatbotVersion = 'v1.0') {
  const response = await fetch(`${API_BASE_URL}/run-tests/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      chatbot_version: chatbotVersion,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(JSON.stringify(errorData))
  }

  return response.json()
}