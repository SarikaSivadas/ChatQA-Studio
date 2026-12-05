# ChatQA Studio

**A Chatbot Testing and Quality Evaluation Platform**

ChatQA Studio is a full-stack web application designed to test chatbot responses, manage test cases, detect bugs, evaluate response quality, and monitor chatbot performance across different versions.

## Features

- **Dashboard Analytics:** Monitor total test cases, passed tests, failed tests, and detected bugs.
- **Test Case Management:** Create, view, and manage chatbot test cases.
- **Chatbot Simulator:** Send messages and observe chatbot responses.
- **Automated Testing:** Execute saved test cases and compare actual responses against expected responses.
- **Bug Detection:** Identify failed test cases and maintain bug reports.
- **Test History:** Track test executions across chatbot versions.
- **Regression Testing:** Compare chatbot versions to identify regressions and improvements.
- **Response Evaluation:** Evaluate relevance, correctness, clarity, and similarity using rule-based scoring.

## Technology Stack

**Frontend**

- React.js
- JavaScript
- HTML
- CSS
- Vite

**Backend**

- Python
- Django
- Django REST Framework

**Database**

- SQLite

**Development Tools**

- Visual Studio Code
- Git
- GitHub
- Postman

## Project Structure

```text
ChatQA-Studio/
│
├── backend/
│   ├── config/
│   ├── qa_engine/
│   ├── manage.py
│   └── db.sqlite3
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── api.js
│   ├── package.json
│   └── index.html
│
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ChatQA-Studio
```

### 2. Set up the backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install django djangorestframework django-cors-headers
```

Run database migrations:

```bash
python manage.py migrate
```

Start the backend server:

```bash
python manage.py runserver
```

Backend URL: `http://127.0.0.1:8000/`

### 3. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173/`

## API Endpoints

| Endpoint                  | Method    | Purpose                     |
| ------------------------- | --------- | --------------------------- |
| `/api/health/`            | GET       | Backend health check        |
| `/api/testcases/`         | GET, POST | Manage test cases           |
| `/api/bugs/`              | GET, POST | Manage bug reports          |
| `/api/chatbot/`           | POST      | Simulate chatbot responses  |
| `/api/run-tests/`         | POST      | Execute automated tests     |
| `/api/test-report/`       | GET       | Retrieve test report        |
| `/api/evaluate-response/` | POST      | Evaluate chatbot responses  |
| `/api/executions/`        | GET       | View test execution history |
| `/api/compare-versions/`  | POST      | Compare chatbot versions    |

## Quality Evaluation

The response evaluation engine calculates four metrics:

- Relevance
- Correctness
- Clarity
- Similarity

An overall score is calculated from these metrics. The current implementation uses rule-based heuristics and text similarity, rather than an external AI model.

The chatbot simulator currently uses predefined rules to generate responses.

## Learning Outcomes

This project demonstrates practical experience with:

- Full-stack application development
- REST API development and integration
- Database models and CRUD operations
- Automated software testing
- Bug tracking and reporting
- Regression testing
- Frontend and backend integration
- Basic response quality evaluation

## Future Improvements

- Integrate an AI-powered chatbot.
- Introduce more advanced response evaluation.
- Add user authentication and role-based access.
- Generate downloadable test reports.
- Deploy the application online.

## Author

**Sarika S Nair**

Built as a hands-on project to explore software engineering, chatbot testing, and quality assurance.
