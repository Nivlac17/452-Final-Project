# DustSpeakers web app

Production has two static Vite frontends: `dustspeakers-site/` in the `Nivlac17/452-Final-Project` repository at `https://dustspeakers.com/`, and the `/DustSpeakers/` route in the `Nivlac17/calvinmerrell.com` website repository. Both frontends use the same Supabase project for accounts, personas, source files, and conversations. This `web/` folder contains the earlier Next.js implementation plus the Supabase schema and Edge Functions shared by the live sites. The frontend source should stay aligned across both repositories, with only domain-specific route and OAuth callback differences.

In the Next.js implementation in this folder, persona sources can be added by pasting a titled story or by uploading `.txt`, `.md`, or Word `.docx` files. Google Docs can be pasted directly or downloaded from Google Docs as a Word document before uploading. Direct Google Drive import is not included. The deployed static Vite app has its own uploader and must be updated separately for these options to appear on the live site.

## Supabase setup

1. Use the existing Supabase project shared by both live domains, or create a separate project for local development.
2. For a new project, apply the SQL files in `supabase/migrations/` in numerical order. The first migration creates the core persona/document tables and private Storage buckets; the second adds owner-readable, server-written quote evidence and automatic writing-style profiles.
3. In **Authentication → Providers**, enable Email and Google sign-in as desired. Supabase Auth manages passwords; DustSpeakers does not write passwords into application tables.
4. In **Authentication → URL Configuration**, set the canonical site URL to `https://dustspeakers.com/` and add these allowed redirect URLs:
   - `https://dustspeakers.com/`
   - `https://www.dustspeakers.com/`
   - `https://calvinmerrell.com/PersonaBuilder/` (the existing compatibility callback forwards to `/DustSpeakers/`)
   - `https://calvinmerrell.com/DustSpeakers/`
   - `http://localhost:5173/`
5. If Google OAuth is enabled, add the live domains and `http://localhost:5173` as authorized JavaScript origins, then add the Supabase callback URL shown in the Google provider settings as an authorized redirect URI.
6. From this `web/` folder, use the Supabase CLI to link the project and deploy both functions:

   ```sh
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase functions deploy process-document
   supabase functions deploy ask-persona
   ```

7. Add `OPENAI_API_KEY` under **Project Settings → Edge Functions → Secrets** (or the Supabase secrets settings shown for your project). The Edge Functions use this server-side key for embeddings and answer generation. Never add it to the static website, GitHub Pages build variables, or any `VITE_`/`NEXT_PUBLIC_` browser variable.
8. Configure both GitHub Pages builds with the same Supabase project URL and publishable key. The CalvinMerrell.com website repository reads `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` Actions secrets; this repository’s DustSpeakers Pages workflow reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` Actions variables. The publishable key is intended for browser use and protected by row-level security.

For local use of the deployed Vite app, the website repository’s ignored `.env.local` file accepts `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; then run `npm run dev` in `vite-calvinmerrell.com` and open `http://localhost:5173/DustSpeakers/`.

## Server-side AI behavior

- `supabase/functions/process-document` reads an authenticated user’s private text file, splits it into overlapping chunks, requests 1536-dimensional embeddings from `text-embedding-3-small`, and saves those chunks under the user’s account.
- `supabase/functions/ask-persona` retrieves the closest passages, asks the configured chat model for a source-grounded answer, and returns citation data.
- Defaults are `text-embedding-3-small` and `gpt-4.1-mini`. Optional Edge Function secrets `OPENAI_EMBEDDING_MODEL` and `OPENAI_CHAT_MODEL` can override the defaults.
- After indexing a source, `process-document` automatically looks for explicitly quoted text, asks the configured chat model to retain only quotes confidently attributed to the persona, and builds a small writing-style profile when enough quote evidence exists (at least five quotes and 150 words). The first persona question also performs a one-time backfill from existing ready sources. The server-only `persona_voice_quotes` and `persona_voice_profiles` tables keep quote provenance and the generated profile; owner-only RLS permits reading, while Edge Functions write through the service role. `OPENAI_STYLE_MODEL` can override the chat model for profile generation. The `ask-persona` function uses the profile only to guide phrasing; retrieved passages remain the evidence for facts. If quotes are sparse or attribution is ambiguous, the app uses its normal response style.

The deployed Edge Function currently processes `.txt` files up to 10 MB; the indexing function limits extracted text to 500,000 characters per file. PDFs, legacy `.doc`, OCR, audio, voice cloning, direct Google Drive import, and model fine-tuning are outside the first release.

The public Harold demo Edge Function permits requests from both `https://calvinmerrell.com` and `https://dustspeakers.com` (plus their local development origin). When changing either domain, keep the Edge Function CORS allowlist and Supabase Auth redirect allowlist aligned.
