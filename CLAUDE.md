# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev          # start development server
npm run build        # production build
npm run lint         # ESLint
npm run test         # run tests (vitest)
npm run ingest       # ingest content/medical-docs/ into the RAG corpus
npx vitest run path/to/file.test.ts  # run a single test file
npx prisma migrate dev   # apply a new migration in development
npx prisma generate      # regenerate the Prisma client (output: lib/generated/prisma/)
```

## Architecture

### Request flow

1. `middleware.ts` — protects page routes (`/`, `/chat/:path*`) via NextAuth; redirects unauthenticated users to `/login`. API routes are **not** in the matcher — they handle auth themselves and return JSON 401.
2. `app/api/chat/route.ts` — streaming chat endpoint. Validates session + chat ownership, saves messages to Postgres, runs the emergency-symptom audit log, performs RAG retrieval, then streams via OpenRouter.
3. `components/ChatView.tsx` — client component; drives `useChat` from `@ai-sdk/react`. Runs the same emergency-symptom check synchronously **before** sending, so the banner appears instantly without waiting on the server.

### Auth split (important)

NextAuth v5 runs in two separate instances to satisfy Edge vs. Node runtime constraints:

- `auth.config.ts` — edge-safe subset (no Prisma, no bcrypt). Used by `middleware.ts` which runs in the Edge runtime.
- `auth.ts` — full config extending `authConfig`; adds the Credentials provider (Prisma + bcrypt). Used in Server Components and Route Handlers, which run on Node.

Do not import `auth.ts` from middleware, and do not put Prisma/bcrypt into `auth.config.ts`.

### AI / model config

All model configuration lives in `lib/ai/models.ts`. Change `DEFAULT_MODEL` there to switch the app's default. `FALLBACK_MODELS` are passed to OpenRouter's server-side fallback feature — the app never retries itself.

Embeddings are configured separately in `lib/ai/embeddings.ts` and use `openai/text-embedding-3-small` (1536 dimensions) via OpenRouter.

### RAG pipeline

- **Source documents**: `content/medical-docs/` — `.md` or `.txt` files.
- **Ingestion**: `npm run ingest` → `scripts/ingest-documents.ts` → `lib/rag/ingest.ts`. Re-ingesting a file with the same derived title replaces its previous chunks (idempotent).
- **Retrieval**: `lib/rag/retrieve.ts` performs cosine similarity search via raw SQL (`<=>` operator from pgvector). The `DocumentChunk.embedding` column is typed `Unsupported("vector(1536)")` in Prisma — **no generated-client accessor exists**; all vector operations must use `prisma.$queryRaw`.
- **At inference time**: relevant chunks are appended to the system prompt as a labeled reference block. RAG errors are caught and logged; the request falls back to the base system prompt so chat is never blocked.

### Emergency guard

`lib/health-assistant/emergency-guard.ts` is the single source of truth for emergency-symptom detection. It is imported by both the client (`ChatView`) and the server (`api/chat`). Add new symptoms there; nothing else needs to change.

### Database schema

Models: `User`, `Chat`, `Message` (with `Role` enum), `Document`, `DocumentChunk`. The `pgvector` extension must be enabled in Postgres before running migrations that add vector columns.

## Product Requirements

This is a healthcare application.

The AI:

- provides health information and education
- does not diagnose with certainty
- does not prescribe medications
- encourages professional medical advice
- escalates emergencies

## Coding Standards

- Use TypeScript strict mode.
- Follow React and Next.js best practices.
- Prefer server components when possible.
- Keep components small and reusable.
- Avoid unnecessary complexity.
- Explain architectural decisions before implementing.

## AI Features

- All AI responses must stream.
- Use OpenRouter as the model provider.
- The default model is DeepSeek Chat.
- Keep model configuration centralized in `lib/ai/models.ts`.

## Development Workflow

Before implementing a feature:

1. Analyze the existing architecture.
2. Explain which files need modification.
3. Propose an implementation plan.
4. Implement incrementally.
5. Avoid rewriting unrelated code.

## Response Style

- Be concise.
- Prefer editing existing files.
- Avoid generating large amounts of boilerplate.
- Explain tradeoffs when relevant.
