# CodeMorph AI

### Analyze. Understand. Transform.

CodeMorph AI is a full-stack intelligent code analysis and humanization platform designed to help developers understand code quality, inspect program structure, measure complexity, and transform code using AI.

It combines static code analysis, Babel AST parsing, interactive visualizations, and AI-powered code transformation in a modern developer dashboard.

---

## Features

- **Code Analysis:** Analyze source code and evaluate quality, complexity, maintainability, and duplication.
- **AST Analysis:** Inspect JavaScript and TypeScript syntax using Babel AST parsing.
- **Function Complexity:** View individual function complexity, decision points, parameters, and complexity levels.
- **AI Code Analysis:** Integrate AI-powered code insights when API access is available.
- **Code Humanization:** Transform code using an AI-powered humanization service.
- **Interactive Code Editor:** Write and inspect code using Monaco Editor.
- **Dashboard Analytics:** Monitor analysis activity, language statistics, and usage trends.
- **Analysis History:** Save, search, review, and delete previous analysis records.
- **Authentication:** Secure registration, login, and protected API access.
- **Data Visualization:** Display code metrics and analytics using interactive charts.

---

## Technology Stack

### Frontend

| Technology       | Purpose                      |
| ---------------- | ---------------------------- |
| React.js         | User interface               |
| Create React App | Frontend build environment   |
| Redux Toolkit    | Global state management      |
| React Router     | Application routing          |
| Axios            | API communication            |
| Monaco Editor    | Code editing                 |
| Recharts         | Analytics and visualizations |
| Framer Motion    | UI animations                |
| Lucide React     | Icons                        |

### Backend

| Technology     | Purpose                              |
| -------------- | ------------------------------------ |
| Node.js        | JavaScript runtime                   |
| Express.js     | REST API framework                   |
| MongoDB        | Database                             |
| Mongoose       | Database modeling                    |
| JSON Web Token | Authentication                       |
| bcryptjs       | Password hashing                     |
| Zod            | Request validation                   |
| Babel Parser   | AST parsing                          |
| OpenAI API     | AI-powered analysis and humanization |

### Development Tools

- Git and GitHub
- Visual Studio Code
- npm
- PowerShell

---

## Project Architecture

```text
CodeMorph-AI/
│
├── client/
│   ├── public/
│   └── src/
│       ├── app/
│       ├── components/
│       ├── features/
│       ├── pages/
│       ├── services/
│       └── styles/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sachintambre/CodeMorph-AI.git
cd CodeMorph-AI
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

Configure the following variables:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
CLIENT_URL=http://localhost:3000
```

Replace the example values with your own credentials.

### 3. Start the Backend

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 4. Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

### 5. Start the Frontend

```bash
npm start
```

The frontend runs at:

`http://localhost:3000`

---

## API Overview

| Endpoint             | Method | Description                   |
| -------------------- | ------ | ----------------------------- |
| `/api/health`        | GET    | Server health check           |
| `/api/auth/register` | POST   | Register a user               |
| `/api/auth/login`    | POST   | Authenticate a user           |
| `/api/auth/me`       | GET    | Retrieve authenticated user   |
| `/api/analyzer`      | POST   | Analyze source code           |
| `/api/humanizer`     | POST   | Humanize source code          |
| `/api/history`       | GET    | Retrieve analysis history     |
| `/api/history/:id`   | GET    | Retrieve a history record     |
| `/api/history/:id`   | DELETE | Delete a history record       |
| `/api/history/stats` | GET    | Retrieve dashboard statistics |

Protected endpoints require a valid authentication token.

---

## Analysis Capabilities

CodeMorph AI combines static analysis and AST-based structural analysis.

**Static Analysis**

- Code quality assessment
- Complexity estimation
- Maintainability assessment
- Duplicate code detection
- Code structure signals and recommendations

**AST Analysis**

- Function and arrow function detection
- Conditional and loop detection
- Function-level complexity
- Decision point analysis
- Parameter analysis
- Nesting depth analysis
- Import and export detection
- Async and generator function detection

AST metrics are derived from parsed syntax. Some static analysis metrics are heuristic estimates.

---

## Environment Variables and Security

- Never commit `.env` files.
- Keep API keys and database credentials private.
- Use a strong JWT secret.
- Configure your own MongoDB connection.
- Use `.env.example` as the configuration template.

---

## Important Notes

- AI-powered features require an active OpenAI API account with available API credits.
- Static analysis and Babel AST analysis can operate independently of OpenAI API availability.
- AI-generated transformations depend on successful API access.

---

## Future Improvements

- Expanded programming language support
- Advanced code quality insights
- Enhanced AI transformation workflows
- More detailed code analytics
- Additional developer productivity tools

---

## Author

**Sachin Tambre**

GitHub: [@sachintambre](https://github.com/sachintambre)

LinkedIn: [Sachin Tambre](https://www.linkedin.com/in/sachin-tambre-309732217/)

---

## License

This project is currently available without a declared open-source license. All rights are reserved by the author unless a license is added.
