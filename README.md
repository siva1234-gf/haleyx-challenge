<div align="center">

# ⚙️ Workflow Automation Engine

**A dynamic, rule-driven workflow execution platform built with Node.js, Express, and MongoDB.**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.x-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![License](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)](LICENSE)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [API Reference](#-api-reference)
- [Setup & Installation](#-setup--installation)
- [Example Workflow](#-example-workflow)
- [Rule Engine](#-rule-engine)
- [Running Tests](#-running-tests)

---

## 🌐 Overview

The **Workflow Automation Engine** is a full-stack platform that allows teams to design, manage, and execute multi-step business workflows entirely through configuration — no hard-coded logic required.

Workflows are composed of **Steps** (units of work), **Rules** (condition-based routing), and **Executions** (live run instances). A built-in rule engine evaluates runtime conditions against live data and dynamically determines the path each execution follows through the workflow graph.

Common use cases include:

- **Expense approval pipelines** — route requests based on amount and priority
- **HR onboarding flows** — chain tasks, notifications, and approval gates
- **Document review processes** — escalate or auto-approve based on metadata
- **Customer support routing** — direct tickets to the right team automatically

---

## ✨ Features

| Category | Details |
|----------|---------|
| **Workflow Management** | Create, version, activate/deactivate, and delete workflows |
| **Step Composition** | Add ordered steps of type `task`, `approval`, or `notification` |
| **Rule-Based Routing** | Priority-ordered condition rules determine the next step at runtime |
| **Dynamic Rule Engine** | Evaluates JavaScript expressions safely in a sandboxed `vm` context |
| **Execution Engine** | Traverses workflow graphs automatically from start step to completion |
| **Audit Logging** | Every step transition is logged with rule evaluation results |
| **Cycle Detection** | Prevents infinite loops via visited-step tracking and a MAX_STEPS cap |
| **Error Recovery** | Failed executions are sealed with a `failed` status and partial log |
| **Pagination & Filtering** | All list endpoints support `page`, `limit`, and field-based filters |
| **Developer Friendly** | Centralised error handling, structured JSON responses, timestamped logging |

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                        React Frontend                        │
│              (Workflow Builder UI — coming soon)             │
└────────────────────────────┬─────────────────────────────────┘
                             │ HTTP / REST
┌────────────────────────────▼─────────────────────────────────┐
│                      Express REST API                        │
│                                                              │
│   ┌──────────┐  ┌──────────┐  ┌───────────┐  ┌──────────┐  │
│   │Workflows │  │  Steps   │  │   Rules   │  │Executions│  │
│   │  Router  │  │  Router  │  │  Router   │  │  Router  │  │
│   └────┬─────┘  └────┬─────┘  └─────┬─────┘  └─────┬────┘  │
│        │             │              │               │        │
│   ┌────▼─────────────▼──────────────▼───────────────▼────┐  │
│   │                   Controllers Layer                   │  │
│   └────────────────────────┬──────────────────────────────┘  │
│                            │                                  │
│   ┌────────────────────────▼──────────────────────────────┐  │
│   │                   Services Layer                      │  │
│   │                                                       │  │
│   │   ┌──────────────────┐   ┌─────────────────────────┐ │  │
│   │   │ workflowEngine   │──▶│   ruleEngineService     │ │  │
│   │   │  (execution loop)│   │  (vm sandbox evaluator) │ │  │
│   │   └──────────────────┘   └─────────────────────────┘ │  │
│   └────────────────────────┬──────────────────────────────┘  │
│                            │                                  │
│   ┌────────────────────────▼──────────────────────────────┐  │
│   │               Mongoose ODM / Models                   │  │
│   └────────────────────────┬──────────────────────────────┘  │
└────────────────────────────┼─────────────────────────────────┘
                             │
              ┌──────────────▼──────────────┐
              │          MongoDB            │
              │                             │
              │  workflows   steps   rules  │
              │  executions  execution_logs │
              └─────────────────────────────┘
```

### Execution Engine Flow

```
runWorkflow(workflowId, inputData)
    │
    ├─ Validate workflow (active, has start step)
    ├─ Create Execution { status: "running" }
    │
    └─ LOOP ──────────────────────────────────────────────────────┐
         │                                                         │
         ├─ [Guard] Cycle detection (visited step Set)             │
         ├─ [Guard] MAX_STEPS = 100 hard cap                       │
         │                                                         │
         ├─ executeStep()  →  task | approval | notification       │
         ├─ Fetch Rules for step  (sorted by priority ASC)         │
         ├─ evaluateRules(rules, data)  →  { matchedRule, nextStepId, log }
         ├─ Write ExecutionLog entry                               │
         ├─ Advance Execution.current_step_id                      │
         └─ nextStepId? ──── YES ──────────────────────────────────┘
                      │
                      NO
                      │
              ┌───────▼────────┐       ┌──────────────┐
              │   COMPLETED    │  or   │    FAILED     │
              └────────────────┘       └──────────────┘
```

---

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18+ | Runtime |
| **Express** | 4.x | HTTP framework & routing |
| **MongoDB** | 7.x | Document database |
| **Mongoose** | 8.x | ODM, schema validation, indexing |
| **dotenv** | 16.x | Environment variable management |
| **helmet** | 7.x | HTTP security headers |
| **cors** | 2.x | Cross-origin resource sharing |
| **vm** (built-in) | — | Sandboxed rule condition evaluation |
| **nodemon** | 3.x | Dev-mode auto-restart |
| **Jest** | 29.x | Unit testing |

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 18** | UI framework |
| **React Router** | Client-side routing |
| **Axios** | API communication |

---

## 📁 Project Structure

```
workflow-automation-engine/
│
├── backend/
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   │
│   ├── controllers/
│   │   ├── workflowController.js    # Workflow CRUD handlers
│   │   ├── stepController.js        # Step CRUD handlers
│   │   └── executionController.js   # Execution trigger + query handlers
│   │
│   ├── middleware/
│   │   ├── errorHandler.js          # Centralised error → JSON mapping
│   │   └── notFound.js              # 404 catch-all
│   │
│   ├── models/
│   │   ├── Workflow.js              # Workflow schema
│   │   ├── Step.js                  # Step schema
│   │   ├── Rule.js                  # Rule schema
│   │   ├── Execution.js             # Execution lifecycle schema
│   │   └── ExecutionLog.js          # Immutable step-transition audit log
│   │
│   ├── routes/
│   │   ├── workflowRoutes.js        # /api/workflows + nested step routes
│   │   ├── stepRoutes.js            # /api/steps (direct access)
│   │   └── executionRoutes.js       # /api/executions
│   │
│   ├── scripts/
│   │   └── seed.js                  # Sample data seeder (Expense Approval)
│   │
│   ├── services/
│   │   ├── workflowEngine.js        # Core execution loop
│   │   └── ruleEngineService.js     # Sandboxed condition evaluator
│   │
│   ├── utils/
│   │   ├── logger.js                # Timestamped log levels
│   │   └── ruleEngine.test.js       # Jest unit tests
│   │
│   ├── .env                         # Local secrets (git-ignored)
│   ├── .env.example                 # Template for team setup
│   ├── .gitignore
│   ├── package.json
│   └── server.js                    # Express app entry point
│
└── frontend/                        # React app (scaffold coming soon)
```

---

## 📡 API Reference

All endpoints are prefixed with `/api`. Responses follow a consistent envelope:

```json
{ "success": true | false, "data": {}, "message": "..." }
```

### Workflows

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/workflows` | Create a workflow |
| `GET` | `/api/workflows` | List all workflows (`?is_active&page&limit`) |
| `GET` | `/api/workflows/:id` | Get workflow by ID |
| `PUT` | `/api/workflows/:id` | Update workflow |
| `DELETE` | `/api/workflows/:id` | Delete workflow |

### Steps

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/workflows/:workflow_id/steps` | Add step to a workflow |
| `GET` | `/api/workflows/:workflow_id/steps` | List steps (sorted by `order`) |
| `PUT` | `/api/steps/:id` | Update a step |
| `DELETE` | `/api/steps/:id` | Delete a step |

### Executions

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/executions/run/:workflow_id` | Trigger a workflow execution |
| `GET` | `/api/executions` | List executions (`?workflow_id&status&page&limit`) |
| `GET` | `/api/executions/:id` | Get execution + full step audit log |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Server health check |

---

## 🚀 Setup & Installation

### Prerequisites

- [Node.js](https://nodejs.org) v18 or higher
- [MongoDB](https://www.mongodb.com/try/download/community) v6+ running locally (or a [MongoDB Atlas](https://cloud.mongodb.com) connection string

### 1. Clone the repository

```bash
git clone https://github.com/your-org/workflow-automation-engine.git
cd workflow-automation-engine
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/workflow_engine
NODE_ENV=development
JWT_SECRET=your_secure_secret_here
```

### 3. Install dependencies

```bash
npm install
```

### 4. Seed sample data (optional)

```bash
npm run seed
```

This creates the **Expense Approval Workflow** with steps and rules ready to execute.

### 5. Start the development server

```bash
npm run dev
```

The API will be available at `http://localhost:5000`.

### 6. Verify

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Workflow Automation Engine is running",
  "timestamp": "2026-03-15T15:44:00.000Z"
}
```

---

## 📌 Example Workflow

The seed script creates a complete **Expense Approval Workflow**. Here's how to run it end-to-end.

### Step 1 — Get the seeded workflow ID

```bash
curl http://localhost:5000/api/workflows
```

Copy the `_id` from the `Expense Approval Workflow` object.

### Step 2 — Trigger an execution

**Scenario A: High-amount, high-priority → Finance Notification**
```bash
curl -X POST http://localhost:5000/api/executions/run/<workflow_id> \
  -H "Content-Type: application/json" \
  -d '{ "data": { "amount": 250, "priority": "High", "reason": "Team offsite" } }'
```

**Scenario B: Low amount → CEO Approval**
```bash
curl -X POST http://localhost:5000/api/executions/run/<workflow_id> \
  -H "Content-Type: application/json" \
  -d '{ "data": { "amount": 80, "priority": "Normal" } }'
```

**Scenario C: High amount, normal priority → Task Rejection (DEFAULT rule)**
```bash
curl -X POST http://localhost:5000/api/executions/run/<workflow_id> \
  -H "Content-Type: application/json" \
  -d '{ "data": { "amount": 500, "priority": "Normal" } }'
```

### Step 3 — Inspect the audit log

```bash
curl http://localhost:5000/api/executions/<execution_id>
```

Response includes the full `logs` array — one entry per step, with every rule's evaluated result.

### Routing Logic

```
[START] Manager Approval
    │
    ├─ priority: 1  →  amount > 100 && priority == "High"  →  Finance Notification
    ├─ priority: 2  →  amount <= 100                        →  CEO Approval
    └─ priority: 3  →  true (DEFAULT)                       →  Task Rejection
```

---

## ⚡ Rule Engine

Conditions are standard JavaScript expressions evaluated in a **sandboxed `vm` context** — no access to `process`, `require`, or the Node.js runtime.

### Supported Syntax

| Pattern | Example |
|---------|---------|
| Numeric comparison | `amount > 100` |
| Equality / inequality | `priority == "High"`, `status != "pending"` |
| Boundary check | `score >= 90` |
| Logical AND | `amount > 100 && country == "US"` |
| Logical OR | `tier == "gold" \|\| amount > 500` |
| Boolean flag | `is_urgent`, `!is_flagged` |
| DEFAULT (always true) | `true` |

### Security Model

| Concern | Mitigation |
|---------|-----------|
| Access to Node internals | `vm.runInNewContext` isolates the V8 context |
| Prototype pollution | Sandbox built with `Object.create(null)` |
| Runaway expressions | 100ms execution timeout per condition |
| Unhandled errors | Caught and returned as `false` — no crashes |

---

## 🧪 Running Tests

```bash
cd backend
npm test
```

The test suite (`utils/ruleEngine.test.js`) covers:

- Numeric comparisons (`>`, `<`, `>=`, `<=`)
- String equality and inequality
- Logical `&&` / `||` operators
- Boolean / truthy conditions
- Priority-based rule resolution
- Cycle-free evaluation of full rule arrays
- Error and safety scenarios (null input, syntax errors, prototype injection)

---

## 🗺️ Roadmap

- [ ] Rule CRUD APIs (`POST/GET/PUT/DELETE /api/rules`)
- [ ] React workflow builder UI (drag-and-drop step designer)
- [ ] JWT Authentication & role-based access control
- [ ] Approval step webhook callbacks (pause & resume executions)
- [ ] Real notification integrations (email, Slack, webhook)
- [ ] Workflow versioning & rollback
- [ ] Execution replay from any step

---

## 📄 License

This project is licensed under the **ISC License**.

---

<div align="center">
Built with ❤️ using Node.js · Express · MongoDB · React
</div>
