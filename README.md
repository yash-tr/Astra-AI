# ✨ Astra AI

**AI-Powered Multi-Agent Customer Support System**


Astra AI is an intelligent customer support platform built with a multi-agent architecture. A router agent analyzes incoming queries and delegates to specialized sub-agents, each equipped with database-backed tools. The system maintains conversational context across messages for accurate, personalized responses.



---

## 🎯 Features

- **Multi-Agent Architecture**: Router agent + 3 specialized sub-agents
- **Intelligent Routing**: LLM-powered intent classification with structured outputs
- **Database-Backed Tools**: Real data queries for orders, payments, and history
- **Streaming Responses**: Token-level streaming for real-time AI responses
- **Context Management**: Conversation history with compaction for long threads
- **Type-Safe**: End-to-end type safety with Hono RPC
- **Rate Limiting**: Built-in protection against API abuse

---

## 🏗️ Architecture

```
Customer Query
      ↓
┌─────────────────┐
│  Router Agent   │ ← LLM-powered intent classification
│  (Classifier)   │   Uses structured outputs for efficiency
└────────┬────────┘
         │
    ┌────┴────┬──────────┐
    ↓         ↓          ↓
┌───────┐ ┌────────┐ ┌─────────┐
│Support│ │ Orders │ │ Billing │ ← Specialist Agents
│Agent  │ │ Agent  │ │  Agent  │
└───┬───┘ └────┬───┘ └────┬────┘
    │          │          │
    ↓          ↓          ↓
┌───────────────────────────────┐
│       Database Tools          │ ← PostgreSQL + Prisma
│  (History, Orders, Billing)   │
└───────────────────────────────┘
         │
         ↓
┌─────────────────┐
│   LLM Provider  │ ← Gemini API (Vercel AI SDK)
│   (Streaming)   │
└─────────────────┘
         │
         ↓
   Streaming Response
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite |
| **Backend** | Hono.dev |
| **Database** | PostgreSQL |
| **ORM** | Prisma |
| **AI** | Vercel AI SDK, Google Gemini |
| **Monorepo** | Turborepo, pnpm |
| **Type Safety** | TypeScript, Hono RPC |

---

## 📁 Project Structure

```
astra-ai/
├── apps/
│   ├── backend/                  # Backend API
│   │   ├── src/
│   │   │   ├── core/             # Config, database, errors
│   │   │   ├── modules/
│   │   │   │   ├── agents/       # Router + Specialists
│   │   │   │   │   ├── router/   # Intent classification
│   │   │   │   │   └── specialists/
│   │   │   │   ├── chat/         # Chat controller/service
│   │   │   │   └── health/       # Health checks
│   │   │   ├── tools/            # Database tools
│   │   │   ├── providers/        # LLM providers
│   │   │   ├── middleware/       # Error handling, rate limiting
│   │   │   ├── shared/           # Utilities
│   │   │   ├── routes.ts
│   │   │   └── server.ts
│   │   └── prisma/
│   │       ├── schema.prisma
│   │       └── seed.ts
│   │
│   └── frontend/                 # Frontend
│       └── src/
│           └── App.tsx
│
├── turbo.json
└── pnpm-workspace.yaml
```

---
## Test Files
```
apps/backend/src/
├── modules/agents/router/__tests__/
│   ├── keyword.strategy.test.ts    (18 tests)
│   ├── semantic.strategy.test.ts   (17 tests)
│   └── router.agent.test.ts        (6 tests)
├── modules/agents/specialists/__tests__/
│   ├── support.specialist.test.ts  (8 tests)
│   ├── orders.specialist.test.ts   (7 tests)
│   └── billing.specialist.test.ts  (7 tests)
├── modules/chat/__tests__/
│   └── chat.service.test.ts        (6 tests)
├── tools/__tests__/
│   ├── orders.tool.test.ts         (7 tests)
│   └── billing.tool.test.ts        (10 tests)
├── shared/__tests__/
│   └── context.utils.test.ts       (7 tests)
├── providers/llm/__tests__/
│   └── mock.adapter.test.ts        (6 tests)
└── middleware/__tests__/
    └── error.middleware.test.ts    (7 tests)
```
## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- pnpm (`npm install -g pnpm`)
- PostgreSQL database

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment

Create `apps/backend/.env`:

```env
# ============================================================
# DATABASE (Required)
# ============================================================
# PostgreSQL connection string
# Local: postgresql://user:password@localhost:5432/astra_ai
# Neon: postgresql://user:password@ep-xxx.region.neon.tech/dbname?sslmode=require
# Supabase: postgresql://postgres:password@db.xxx.supabase.co:5432/postgres
DATABASE_URL=postgresql://user:password@localhost:5432/astra_ai

# ============================================================
# LLM PROVIDER (Required for AI features)
# ============================================================
# Provider: "gemini" (recommended) or "mock" (for testing)
LLM_PROVIDER=gemini

# Google Gemini API Key (free tier available)
# Get your key: https://makersuite.google.com/app/apikey
GOOGLE_GENERATIVE_AI_API_KEY=your-gemini-api-key-here

# ============================================================
# ROUTING STRATEGY (Optional)
# ============================================================
# How to classify customer intent:
# - "llm": AI-powered classification (recommended, most accurate)
# - "semantic": Embedding-based similarity matching  
# - "keyword": Fast keyword-based matching
ROUTING_STRATEGY=llm

# ============================================================
# SERVER (Optional)
# ============================================================
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

**Get Free Gemini API Key**: https://makersuite.google.com/app/apikey

**Get Free PostgreSQL Database**:
- [Neon](https://neon.tech) - Serverless Postgres (recommended)
- [Supabase](https://supabase.com) - Postgres with extras

### 3. Setup Database

```bash
cd apps/backend

# Generate Prisma client
pnpm db:generate

# Run migrations
pnpm db:migrate

# Seed sample data
pnpm db:seed
```

### 4. Start Development Servers

```bash
# Terminal 1 - Backend
cd apps/backend
pnpm dev

# Terminal 2 - Frontend
cd apps/frontend
pnpm dev
```

- **Backend**: http://localhost:3001
- **Frontend**: http://localhost:5173

---

## 📡 API Endpoints

### Chat Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/messages` | Send new message (JSON response) |
| POST | `/api/chat/messages/stream` | Send new message (streaming) |
| GET | `/api/chat/conversations` | List user conversations |
| GET | `/api/chat/conversations/:id` | Get conversation history |
| DELETE | `/api/chat/conversations/:id` | Delete conversation |

**Aliases**: `/api/chat/threads` endpoints also available

### Agent Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/agents` | List available agents |
| GET | `/api/agents/:type/capabilities` | Get agent capabilities |
| GET | `/api/agents/:type/info` | Get agent information |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |

---

## 🤖 Multi-Agent System

### Router Agent (Parent)

Analyzes incoming customer queries, classifies intent, and delegates to appropriate sub-agent:

**Routing Strategies** (configurable via `ROUTING_STRATEGY` env var):

- **LLM Strategy** (default): AI-powered classification using Gemini with structured outputs (Zod schemas) for token efficiency
- **Semantic Strategy**: Embedding-based similarity matching (BERT-like approach)
- **Keyword Strategy**: Fast keyword-based routing for fallback scenarios

Handles fallback for unclassified queries (defaults to Support Agent).

### Specialist Agents

All three required sub-agents are implemented:

| Agent | Handles | Tools |
|-------|---------|-------|
| **Support Agent** | General support inquiries, FAQs, troubleshooting | `getThreadHistory()` - Query conversation history |
| **Order Agent** | Order status, tracking, modifications, cancellations | `getCustomerPurchases()`, `getPurchaseDetails()`, `getTrackingInfo()` - Fetch order details, check delivery status |
| **Billing Agent** | Payment issues, refunds, invoices, subscription queries | `getCustomerTransactions()`, `getTransactionDetails()`, `getReceiptDetails()`, `checkRefundEligibility()` - Get invoice details, check refund status |

All tools query actual data from the database (PostgreSQL via Prisma).

---

## ✅ Requirements & Bonus Features

### Core Requirements ✓

- [x] **Controller-Service Pattern** - Clean separation of concerns
- [x] **Multi-Agent System** - Router + 3 specialized agents (Support, Orders, Billing)
- [x] **Agent Tools** - Database-backed tools for each specialist
- [x] **Conversation Context** - Maintains context across messages
- [x] **RESTful API** - All required endpoints implemented
- [x] **Streaming Responses** - Real-time token streaming from AI agents
- [x] **Message Persistence** - Conversation and message storage
- [x] **Error Handling** - Middleware-based error handling throughout

### Bonus Features ✓

- [x] **Hono RPC + Monorepo Setup** (+30 points) - Turborepo with end-to-end type safety
- [x] **Rate Limiting** - Per-IP rate limiting (30 requests/minute)
- [x] **Context Management/Compaction** - Automatic context compression for long conversations
- [x] **AI Reasoning Indicator** - "Thinking..." loader with rotating phrases ("Analyzing your request...", "Checking our records...", etc.)
- [x] **Unit/Integration Tests** -  **106 tests** covering router strategies, specialists, tools, and services


---

## 🧪 Testing

**Status**:  **106 tests passing** across 12 test files.

```bash
cd apps/backend
pnpm test           # Run all tests
pnpm test:coverage  # Run with coverage report
```

### Test Coverage

| Area | Tests | Description |
|------|-------|-------------|
| **Router Strategies** | 41 | Keyword, semantic, and router agent classification |
| **Specialist Agents** | 22 | Support, orders, and billing agent responses |
| **Tools** | 17 | Orders and billing database operations |
| **Chat Service** | 6 | Integration tests for message flow |
| **LLM Provider** | 6 | Mock adapter streaming tests |
| **Error Handling** | 7 | Custom error classes |
| **Context Utils** | 7 | Context compaction logic |

---

## 📝 Sample Queries

Try these in the chat interface to test the multi-agent routing:

- **"Where is my order?"** → Routes to **Orders Agent** (fetches order status & tracking)
- **"I need a refund"** → Routes to **Billing Agent** (checks refund eligibility)
- **"How do I reset my password?"** → Routes to **Support Agent** (queries conversation history)
- **"Hey, I was wondering if maybe you could help me track my package?"** → LLM router handles natural language and extracts intent despite fluff

**Demo Credentials** (from seeded database):
- Customer: `alice.johnson@example.com`
- Order: `ORD-2024-78542` (SHIPPED status)

---

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `LLM_PROVIDER` | LLM provider (`gemini` or `mock`) | `gemini` |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini API key | Required for `gemini` |
| `ROUTING_STRATEGY` | Router strategy | `llm` |
| `PORT` | Backend port | `3001` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |

---

## 🔨 Implementation Status & Next Steps

### ✅ Completed

- All core requirements implemented
- Multi-agent system with router + 3 specialists
- Database-backed tools with Prisma
- Streaming API responses
- Context management with compaction
- AI reasoning indicator (rotating "Thinking..." phrases)
- Rate limiting middleware
- Hono RPC + Turborepo monorepo setup





## 📄 License

MIT

---

## 🙏 Acknowledgments

Built with [Hono](https://hono.dev/), [Prisma](https://prisma.io/), [Vercel AI SDK](https://sdk.vercel.ai/), and [Turborepo](https://turbo.build/).
