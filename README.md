[![Try the public Harold demo](https://img.shields.io/badge/TRY%20THE%20LIVE%20DEMO-Ask%20Harold-6D4AFF?style=for-the-badge)](https://calvinmerrell.com/DustSpeakers/?demo=harold)

# DustSpeakers

DustSpeakers is a family history website for preserving and exploring ancestors' stories with AI personas grounded in family writing and memories. Ask a question and see the source passages behind the answer, so the original family material remains visible.

**[Try the public Harold demo](https://dustspeakers.com/?demo=harold)** · **[Visit DustSpeakers](https://dustspeakers.com)** · **[Read the final project report](docs/final_report.md)**

GitHub does not display interactive websites embedded in README files, so the badge above opens the live, read-only Harold demo.

## What it does

- Create a persona for a family member with a name, description, relationship, and image.
- Add stories and other source text to a persona.
- Split source text into overlapping passages and create embeddings for semantic search.
- Ask questions and receive AI-generated, source-grounded answers with passage citations.
- Optionally use a writing-style profile derived from confidently attributed quotations to guide phrasing.
- Keep signed-in personas, files, and conversations private to their owner.

The AI produces evidence-based interpretations; it is not the person speaking. When the available writing does not support an answer, the model is instructed to say so. The public Harold demo uses a fixed, family-approved persona and does not save visitor chat history.

## How it works

~~~mermaid
flowchart LR
    U[User] --> APP[DustSpeakers web app]
    APP --> AUTH[Supabase Auth]
    APP --> DB[(Supabase Postgres + pgvector)]
    APP --> STORE[Private Supabase Storage]
    APP --> EDGE[Supabase Edge Functions]
    EDGE --> STORE
    EDGE --> EMBED[Embedding model]
    EMBED --> DB
    DB -->|Relevant passages| EDGE
    EDGE --> LLM[Language model]
    LLM -->|Answer and citations| APP
~~~

When a source is added, the server chunks its text, creates an embedding for each chunk, and stores the text and vector in Postgres. For a question, it embeds the question and retrieves similar passages scoped to that persona and user. The language model receives the question and retrieved passages and returns a concise answer with source references.

## Data model

~~~mermaid
erDiagram
    AUTH_USERS ||--o{ PERSONAS : owns
    PERSONAS ||--o{ DOCUMENTS : contains
    DOCUMENTS ||--o{ CHUNKS : indexed_as
    PERSONAS ||--o{ CONVERSATIONS : has
    CONVERSATIONS ||--o{ MESSAGES : contains
    PERSONAS ||--o| VOICE_PROFILES : may_have
    PERSONAS ||--o{ VOICE_QUOTES : may_have

    AUTH_USERS {
        uuid id PK
    }
    PERSONAS {
        uuid id PK
        uuid user_id FK
        string name
        text description
        string relationship
    }
    DOCUMENTS {
        uuid id PK
        uuid user_id FK
        uuid persona_id FK
        string file_name
        string storage_path
        string status
    }
    CHUNKS {
        uuid id PK
        uuid user_id FK
        uuid persona_id FK
        uuid document_id FK
        int chunk_index
        text content
        vector embedding
    }
    CONVERSATIONS {
        uuid id PK
        uuid user_id FK
        uuid persona_id FK
    }
    MESSAGES {
        uuid id PK
        uuid conversation_id FK
        string role
        text content
        json sources
    }
    VOICE_PROFILES {
        uuid persona_id PK
        uuid user_id FK
        string status
        json profile
    }
    VOICE_QUOTES {
        uuid id PK
        uuid persona_id FK
        uuid document_id FK
        text quote_text
    }
~~~

## Technology

- **Web app:** Next.js, React, and TypeScript
- **Authentication, database, and file storage:** Supabase Auth, PostgreSQL, and Supabase Storage
- **Vector search:** pgvector
- **AI:** OpenAI embeddings and chat models, called from server-side functions
- **Backend functions:** Supabase Edge Functions

Row-level security policies scope signed-in data to its owner. Source files and persona images use private storage buckets. AI provider secrets remain on the server.

## Repository layout

- web/ — Next.js implementation, Supabase migrations, Edge Functions, and detailed setup notes.
- docs/final_report.md — CS 452 final project report.
- initial_design.md — Initial scope, schema, and design notes.
- project_log.md — Work sessions and project decisions.

There are two production Vite frontends: this repository's dustspeakers-site/ app at dustspeakers.com and the DustSpeakers route in the separate Nivlac17/calvinmerrell.com website repository. Both use the same Supabase project for accounts, personas, documents, and conversations. Their app behavior is kept aligned; the main difference is the domain-specific authentication return path.

## Run the Next.js app locally

1. Install Node.js and npm.
2. In a terminal, enter the web/ directory and install the dependencies:

   ~~~sh
   cd web
   npm ci
   ~~~

3. Copy .env.example to .env.local and fill in your Supabase URL, Supabase publishable key, and server-side OpenAI API key. Keep secret keys out of source control and browser variables.
4. Configure a Supabase project and apply the migrations in web/supabase/migrations/ in order. The full setup, authentication redirect, and Edge Function deployment steps are in [web/README.md](web/README.md).
5. Start the development server:

   ~~~sh
   npm run dev
   ~~~

The local Next.js implementation uses the /DustSpeakers/ base path. The production static frontend is deployed separately.

## Current scope and limitations

- Source processing supports text-oriented files; the deployed Edge Function processes .txt files up to 10 MB and limits extracted text to 500,000 characters per file.
- PDFs, OCR, audio transcription, voice generation, direct Google Drive import, and model fine-tuning are outside the current release.
- The public Harold demo allows up to five questions per IP hash per day and 100 questions per day overall.
- The app has no application-level multi-region failover or alternate AI provider configured.
- No formal load-test results are recorded in this repository.

## Project report

See [docs/final_report.md](docs/final_report.md) for the project summary, diagrams, learnings, AI integration, engineering trade-offs, and submission checklist.
