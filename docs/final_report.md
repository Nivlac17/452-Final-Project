# DustSpeakers — Final Project Report

> **Draft status:** Report scaffold. Replace every [TODO: ...] before submitting. Keep claims aligned with the deployed version and include a real demo link or media file.

## Project summary

DustSpeakers is a family history website that helps people preserve and explore the stories, writing, and memories of their ancestors. Users can create AI personas from family sources, ask questions, and see the passages behind each answer as a way to bring an ancestor's story to life while keeping clear that the AI is an interpretation, not the real person.

## Diagrams

### System architecture

~~~mermaid
flowchart LR
    U[User browser] -->|HTTPS| WEB[DustSpeakers web app]
    WEB -->|Sign-in and user session| AUTH[Supabase Auth]
    WEB -->|Authenticated reads and writes| DB[(Supabase PostgreSQL<br/>personas, documents, chunks,<br/>conversations, messages)]
    WEB -->|Private file access| STORE[Supabase Storage<br/>persona images and source text]
    WEB -->|Authenticated function request| EDGE[Supabase Edge Functions]
    EDGE -->|Verify user and access data| DB
    EDGE -->|Download source files| STORE
    EDGE -->|Create embeddings / answer| AI[OpenAI API]
    DB -->|pgvector similarity search| EDGE
    EDGE -->|Answer and source references| WEB
~~~

### Source indexing and question answering

~~~mermaid
flowchart TD
    A[Upload source text] --> B[Store original in private Storage]
    B --> C[Split text into overlapping chunks]
    C --> D[Create an embedding for each chunk]
    D --> E[(Store chunks and vectors in Postgres)]
    Q[User question] --> QE[Embed question]
    QE --> R[Find nearest persona-specific chunks]
    E --> R
    R --> P[Send question and selected passages to language model]
    P --> O[Return answer with source references]
~~~

### Data model

~~~mermaid
erDiagram
    AUTH_USERS ||--o{ PERSONAS : owns
    PERSONAS ||--o{ DOCUMENTS : has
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
        real attribution_confidence
    }
~~~

## Demo

- **Live public Harold demo:** [Ask Harold a question](https://calvinmerrell.com/DustSpeakers/?demo=harold) — no account needed.
- **Suggested demo path:** open the public Harold demo → ask a question about Harold → inspect the cited family-history passages. For the signed-in workflow, create a persona, add source text, and ask a question grounded in those sources.

## What I learned

1. **Embeddings as a search tool.** I learned how text embeddings represent meaning as vectors and how comparing those vectors can find relevant passages even when a question does not reuse the source's exact words. That gave me a practical semantic-search function for exploring family stories.

2. **RAG systems and similarity search.** I learned how retrieval-augmented generation (RAG) first retrieves relevant source passages and then gives those passages to a language model as context. I also learned how retrieval choices affect whether an answer is supported, which is why DustSpeakers returns source references and asks the model to acknowledge when the sources do not contain an answer.

3. **Writing-style profiles.** I learned different ways to derive a writing-style profile from source material, including identifying attributed quotations, using evidence thresholds, and asking a model to summarize supported style traits. I learned how to add a profile to answer generation while keeping it separate from factual evidence, so style can guide phrasing without inventing facts.

4. **AI credentials and model choices.** I learned about the options for providing developer/API credentials safely and how to select or configure different models for tasks such as embeddings, answer generation, and style analysis. I learned that model choice affects capabilities, quality, and operating cost, and that secret credentials belong on the server rather than in the public browser app.

## AI integration

Yes. DustSpeakers uses a retrieval-augmented generation pipeline for source-grounded question answering. When a user adds source material, the server splits it into overlapping text chunks, creates an embedding for each chunk, and stores the vectors alongside the text in PostgreSQL with pgvector. For a question, the server embeds the question, finds up to six similar chunks belonging to that persona, and sends the question plus those retrieved passages to a language model. The model is instructed to base factual claims on the passages, cite them, and say when the evidence is insufficient.

The app also has a separate writing-style profile path. It looks for direct quotations that can be confidently attributed to the persona and, when there is enough evidence, derives a small profile of supported traits such as tone and sentence length. Signed-in answers can use that profile to guide phrasing, but the retrieved passages remain the evidence for factual answers. The public Harold demo uses a dedicated read-only answering path with citations and rate limits; it does not rely on the signed-in writing-style profile.

## How I used AI to build the project

I used AI as a development partner throughout the project. I used it to brainstorm and refine the product scope, think through the database schema and RAG architecture, implement and debug application features, and review security and privacy questions around account isolation, source citations, and the public demo. I also used AI to compare implementation strategies for embeddings and writing-style profiles, investigate model choices, and improve project documentation. I reviewed the generated suggestions, tested important flows, and adjusted the design as the deployed product and project priorities changed.

## Why this project is interesting to me

I love family history. As a teenager, I served as a temple and family history consultant in my home ward, and I fell in love with learning about my ancestors. I wanted a way to bring their stories to life more fully, and DustSpeakers is my first attempt at that. I hope to keep improving it so that its answers feel more realistic and true to who my ancestors were and how they spoke.

## Engineering notes

### Failover and reliability

The application currently depends on Supabase for authentication, database, storage, and Edge Functions, and on OpenAI for embeddings and answer generation. The project code does not define an application-level multi-region failover or alternate AI provider. If an external AI request or backend call fails, the current function returns an error; the public Harold demo returns a friendly temporary-unavailable message for backend failures. Recovery beyond that depends on the managed providers, and no provider failover behavior has been verified for this project.

For a larger production deployment, I would add monitoring and alerts, retries for transient provider failures, and a documented backup/restore plan for the database and source files. A second AI provider or region would require explicit fallback behavior and testing before it could be counted as failover.

### Scaling and performance

The design uses managed Supabase services and vector similarity search. Current code batches document embedding requests in groups of up to 64 chunks and retrieves up to six passages for a signed-in answer. The text processing function rejects files over 500,000 characters. The public demo limits each IP-hash to five questions per day and the whole demo to 100 questions per day. The database schema does not define a dedicated approximate-nearest-neighbor vector index, and no load-test measurements are recorded here; at larger scale, indexing strategy and measured query latency would be areas to evaluate.

The app relies on managed hosting and database services to scale their infrastructure. No independent performance benchmark has been collected, so I cannot claim a measured response time or capacity.

### Authentication and data isolation

The signed-in app uses Supabase Auth; the deployed frontend supports email/password and Google sign-in. Edge Functions validate the request's bearer token, and database row-level security policies scope persona, document, chunk, conversation, and message access to the owning user. Persona images and source files are stored in private buckets with owner-scoped storage policies. The OpenAI key and Supabase service-role key are configured as server-side secrets rather than browser credentials. The public Harold demo is a separate limited path; it uses a server-side function and database-enforced daily global and per-IP-hash limits, and does not save visitor chat history.

The public demo only exposes the fixed Harold persona and selected family-approved sources. It is not the same as granting public access to user-created personas.

### Concurrency

There is no custom job queue or application-level locking strategy for signed-in document indexing; each upload is processed by an Edge Function request. The public demo's quota function locks its daily usage rows during a database transaction so simultaneous requests cannot all pass the same quota check. The project has not documented a dedicated simultaneous-upload stress test. At higher traffic, background jobs, idempotent indexing, and explicit concurrency/load testing would be useful improvements.

## Project links and sharing

- **GitHub repository:** [Nivlac17/452-Final-Project](https://github.com/Nivlac17/452-Final-Project)
- **Class channel post:** I will post this separately in the class channel.
- **Share this repository as an example for future students:** **yes, share**

## Submission checklist

- [ ] Replace all [TODO: ...] notes with accurate details.
- [x] Include at least three concrete learnings.
- [x] Add the public Harold demo link.
- [ ] Confirm technical claims against the deployed version.
- [ ] Add the class channel post URL after posting.
- [x] Choose exactly **yes, share** or **no, don't share**.
