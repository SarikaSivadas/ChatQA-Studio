
import { useEffect, useState } from 'react'
import './App.css'

import {
  getTestCases,
  getBugs,
  getExecutions,
  createTestCase,
  compareVersions,
  evaluateResponse,
  runAutomatedTests
} from './api'

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [testCases, setTestCases] = useState([])
  const [bugs, setBugs] = useState([])
  const [executions, setExecutions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    user_input: '',
    expected_response: '',
    priority: 'MEDIUM'
  })

  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [versionA, setVersionA] = useState('v1.0')
  const [versionB, setVersionB] = useState('v2.0')
  const [comparison, setComparison] = useState(null)
  const [comparing, setComparing] = useState(false)
  const [comparisonError, setComparisonError] = useState('')

  const [selectedTestCase, setSelectedTestCase] = useState('')
  const [evaluation, setEvaluation] = useState(null)
  const [evaluating, setEvaluating] = useState(false)
  const [evaluationError, setEvaluationError] = useState('')

  const [runningTests, setRunningTests] = useState(false)
  const [runTestMessage, setRunTestMessage] = useState('')
  const [runTestError, setRunTestError] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [testData, bugData, executionData] = await Promise.all([
          getTestCases(),
          getBugs(),
          getExecutions()
        ])

        setTestCases(testData.results || testData)
        setBugs(bugData.results || bugData)
        setExecutions(executionData.results || executionData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  async function handleCreateTestCase(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')

    try {
      await createTestCase(formData)

      const updatedTests = await getTestCases()
      setTestCases(updatedTests.results || updatedTests)

      setFormData({
        title: '',
        user_input: '',
        expected_response: '',
        priority: 'MEDIUM'
      })

      setShowForm(false)
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleCompareVersions(event) {
    event.preventDefault()
    setComparing(true)
    setComparisonError('')
    setComparison(null)

    try {
      const result = await compareVersions(versionA, versionB)
      setComparison(result)
    } catch (err) {
      setComparisonError(err.message)
    } finally {
      setComparing(false)
    }
  }

  async function handleEvaluateResponse(event) {
    event.preventDefault()
    setEvaluating(true)
    setEvaluationError('')
    setEvaluation(null)

    try {
      const result = await evaluateResponse(selectedTestCase)
      setEvaluation(result)
    } catch (err) {
      setEvaluationError(err.message)
    } finally {
      setEvaluating(false)
    }
  }

  async function handleRunTests() {
    setRunningTests(true)
    setRunTestMessage('')
    setRunTestError('')

    try {
      const result = await runAutomatedTests('v1.0')

      const [testData, bugData, executionData] = await Promise.all([
        getTestCases(),
        getBugs(),
        getExecutions()
      ])

      setTestCases(testData.results || testData)
      setBugs(bugData.results || bugData)
      setExecutions(executionData.results || executionData)

      setRunTestMessage(
        `Completed ${result.total_tests} tests. Bugs detected: ${result.bugs_detected}.`
      )
    } catch (err) {
      setRunTestError(err.message)
    } finally {
      setRunningTests(false)
    }
  }

  const passedTests = testCases.filter(
    test => test.status === 'PASS'
  ).length

  const failedTests = testCases.filter(
    test => test.status === 'FAIL'
  ).length

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>ChatQA Studio</h2>
        <p className="tagline">Chatbot Quality Platform</p>

        <nav>
          {[
            'Dashboard',
            'Test Cases',
            'Bug Reports',
            'Evaluations',
            'Test History',
            'Regression Testing'
          ].map(page => (
            <a
              key={page}
              className={activePage === page ? 'active' : ''}
              onClick={() => setActivePage(page)}
            >
              {page}
            </a>
          ))}
        </nav>
      </aside>

      <main className="main">
        <header>
          <div>
            <h1>{activePage}</h1>
            <p>Monitor your chatbot quality and testing performance.</p>
          </div>

          <span className="version">ChatQA Studio v1.0</span>
        </header>

        {loading ? (
          <p>Loading data...</p>
        ) : error ? (
          <p className="error">Error: {error}</p>
        ) : activePage === 'Dashboard' ? (
          <>
            <section className="welcome">
              <h2>Welcome to ChatQA Studio 👋</h2>
              <p>
                Your central workspace for chatbot testing and quality evaluation.
              </p>
            </section>

            <section className="stats">
              <div className="stat-card">
                <p>Total Test Cases</p>
                <h2>{testCases.length}</h2>
              </div>

              <div className="stat-card">
                <p>Passed Tests</p>
                <h2>{passedTests}</h2>
              </div>

              <div className="stat-card">
                <p>Failed Tests</p>
                <h2>{failedTests}</h2>
              </div>

              <div className="stat-card">
                <p>Bugs Detected</p>
                <h2>{bugs.length}</h2>
              </div>
            </section>

            <section className="content-card">
              <h2>Automated Testing</h2>
              <p>
                Run all saved test cases against chatbot version v1.0.
              </p>

              <button
                onClick={handleRunTests}
                disabled={runningTests}
              >
                {runningTests ? 'Running Tests...' : 'Run Tests'}
              </button>

              {runTestMessage && (
                <p>{runTestMessage}</p>
              )}

              {runTestError && (
                <p className="error">{runTestError}</p>
              )}
            </section>

            <section className="content-card">
              <h2>Testing Overview</h2>
              <p>
                Your dashboard is connected to the ChatQA Studio backend.
              </p>
            </section>
          </>
        ) : activePage === 'Test Cases' ? (
          <section className="content-card">
            <h2>All Test Cases</h2>
            <p>View and monitor your chatbot test cases.</p>

            <button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Add Test Case'}
            </button>

            {showForm && (
              <form
                className="test-form"
                onSubmit={handleCreateTestCase}
              >
                <label>Test Case Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      title: e.target.value
                    })
                  }
                  required
                />

                <label>User Input</label>
                <textarea
                  value={formData.user_input}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      user_input: e.target.value
                    })
                  }
                  required
                />

                <label>Expected Response</label>
                <textarea
                  value={formData.expected_response}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      expected_response: e.target.value
                    })
                  }
                  required
                />

                <label>Priority</label>
                <select
                  value={formData.priority}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      priority: e.target.value
                    })
                  }
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>

                {formError && (
                  <p className="error">{formError}</p>
                )}

                <button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Test Case'}
                </button>
              </form>
            )}

            {testCases.length === 0 ? (
              <p>No test cases found.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Title</th>
                      <th>User Input</th>
                      <th>Expected Response</th>
                      <th>Actual Response</th>
                      <th>Status</th>
                      <th>Priority</th>
                    </tr>
                  </thead>

                  <tbody>
                    {testCases.map(test => (
                      <tr key={test.id}>
                        <td>{test.id}</td>
                        <td>{test.title}</td>
                        <td>{test.user_input}</td>
                        <td>{test.expected_response}</td>
                        <td>{test.actual_response || 'Not executed'}</td>
                        <td>
                          <span className={`status ${test.status.toLowerCase()}`}>
                            {test.status}
                          </span>
                        </td>
                        <td>{test.priority}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : activePage === 'Bug Reports' ? (
          <section className="content-card">
            <h2>All Bug Reports</h2>
            <p>Review chatbot issues detected during testing.</p>

            {bugs.length === 0 ? (
              <p>No bugs detected yet.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Bug ID</th>
                      <th>Test Case ID</th>
                      <th>Description</th>
                      <th>Expected Response</th>
                      <th>Actual Response</th>
                      <th>Severity</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bugs.map(bug => (
                      <tr key={bug.id}>
                        <td>{bug.id}</td>
                        <td>{bug.test_case}</td>
                        <td>{bug.description}</td>
                        <td>{bug.expected_response}</td>
                        <td>{bug.actual_response}</td>
                        <td>{bug.severity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : activePage === 'Test History' ? (
          <section className="content-card">
            <h2>Test Execution History</h2>
            <p>Track previous chatbot test executions.</p>

            {executions.length === 0 ? (
              <p>No test executions found yet.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Execution ID</th>
                      <th>Test Case</th>
                      <th>Chatbot Version</th>
                      <th>Actual Response</th>
                      <th>Status</th>
                      <th>Executed At</th>
                    </tr>
                  </thead>

                  <tbody>
                    {executions.map(execution => (
                      <tr key={execution.id}>
                        <td>{execution.id}</td>
                        <td>{execution.test_case}</td>
                        <td>{execution.chatbot_version}</td>
                        <td>{execution.actual_response}</td>
                        <td>{execution.status}</td>
                        <td>
                          {new Date(execution.executed_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : activePage === 'Evaluations' ? (
          <section className="content-card">
            <h2>Response Evaluations</h2>
            <p>Evaluate chatbot responses using quality metrics.</p>

            <form
              onSubmit={handleEvaluateResponse}
              className="test-form"
            >
              <label>Select Test Case</label>

              <select
                value={selectedTestCase}
                onChange={e => setSelectedTestCase(e.target.value)}
                required
              >
                <option value="">Choose a test case</option>

                {testCases.map(test => (
                  <option key={test.id} value={test.id}>
                    {test.title}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                disabled={evaluating || !selectedTestCase}
              >
                {evaluating ? 'Evaluating...' : 'Evaluate Response'}
              </button>
            </form>

            {evaluationError && (
              <p className="error">{evaluationError}</p>
            )}

            {evaluation && (
              <div>
                <h3>Evaluation Results</h3>
                <p>Relevance: {evaluation.relevance_score}%</p>
                <p>Correctness: {evaluation.correctness_score}%</p>
                <p>Clarity: {evaluation.clarity_score}%</p>
                <p>Similarity: {evaluation.similarity_score}%</p>
                <h2>Overall Score: {evaluation.overall_score}%</h2>
                <p>{evaluation.evaluation_feedback}</p>
              </div>
            )}
          </section>
        ) : activePage === 'Regression Testing' ? (
          <section className="content-card">
            <h2>Compare Chatbot Versions</h2>
            <p>Identify regressions and improvements between versions.</p>

            <form
              className="test-form"
              onSubmit={handleCompareVersions}
            >
              <label>Previous Version</label>
              <input
                type="text"
                value={versionA}
                onChange={e => setVersionA(e.target.value)}
                required
              />

              <label>New Version</label>
              <input
                type="text"
                value={versionB}
                onChange={e => setVersionB(e.target.value)}
                required
              />

              {comparisonError && (
                <p className="error">{comparisonError}</p>
              )}

              <button type="submit" disabled={comparing}>
                {comparing ? 'Comparing...' : 'Compare Versions'}
              </button>
            </form>

            {comparison && (
              <>
                <section className="stats">
                  <div className="stat-card">
                    <p>Tests Compared</p>
                    <h2>{comparison.compared_tests}</h2>
                  </div>

                  <div className="stat-card">
                    <p>Regressions</p>
                    <h2>{comparison.regressions}</h2>
                  </div>

                  <div className="stat-card">
                    <p>Improvements</p>
                    <h2>{comparison.improved}</h2>
                  </div>
                </section>

                <h3>Comparison Results</h3>

                {comparison.results.length === 0 ? (
                  <p>No common test cases found between these versions.</p>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Test Case</th>
                          <th>Previous Status</th>
                          <th>New Status</th>
                          <th>Result</th>
                        </tr>
                      </thead>

                      <tbody>
                        {comparison.results.map(result => (
                          <tr key={result.test_case_id}>
                            <td>{result.test_case}</td>
                            <td>{result.old_status}</td>
                            <td>{result.new_status}</td>
                            <td>
                              {result.change.replaceAll('_', ' ') || 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        ) : (
          <section className="content-card">
            <h2>{activePage}</h2>
            <p>This section is coming soon!</p>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
