# Project Log

**Project:** CS 452 Final Project  
**Repository:** [Nivlac17/452-Final-Project](https://github.com/Nivlac17/452-Final-Project)  
**Target effort:** 30–40 hours

Use this log to record each project work session. Add a new entry whenever you work on the project, then commit and push the updated log with the rest of the project work. Record actual time spent; do not count this template as project implementation time.

## Work Sessions

### Session 1 — 2026-11-18 — Project log setup

- **Time spent:** Not recorded (log setup only; exclude from project effort)
- **Goals:** Create the project log and establish a consistent record for future sessions.
- **Work completed:** Added this project log and a reusable session format.
- **Decisions / notes:** Track the date, actual duration, completed work, decisions, blockers, and next steps for every session.
- **Next steps:** Add the project requirements and begin the first implementation or research session.

### Session 2 — 2026-11-18 — Setup and project brainstorming

- **Time spent:** 1 hour 10 minutes
- **Goals:** Review the final project requirements, organize the project workspace, and begin exploring possible project ideas.
- **Work completed:** Set up the project repository and log; reviewed the requirements to build something personally interesting that reads and writes data, use AI to improve the result, and spend 30–40 hours total. Began brainstorming possible ideas.
- **Files / features changed:** `project_log.md`
- **Decisions / notes:** The project idea is still open. Use upcoming conversations to bounce ideas around and narrow toward something motivating and feasible.
- **Blockers:** No project idea selected yet.
- **Next steps:** Continue brainstorming and compare ideas for personal interest, data read/write needs, useful AI contribution, and a realistic 30–40-hour scope.

### Session 3 — 2026-11-19 — Final project layout and initial design

- **Time spent:** 2 hours
- **Goals:** Design the final project layout, define the initial DustSpeakers scope and data model, and document the system architecture and daily implementation goals.
- **Work completed:** Designed the final project layout and ERD. Created `initial_design.md` with the project purpose, first-release goals, ERD, proposed technologies, system flow, and a dated daily plan through the last scheduled day of class instruction.
- **Files / features changed:** `initial_design.md`, `project_log.md`
- **Decisions / notes:** Initial plan uses Next.js and Supabase (Auth, PostgreSQL with pgvector, private Storage), with `.txt` uploads and text Q&A as the first-release scope. Domain hosting still needs confirmation.
- **Blockers:** Hosting and routing setup for `calvinmerrell.com/DustSpeakers` is not yet known.
- **Next steps:** Confirm the domain's existing host and create the application skeleton and Supabase project.

### Session 4 — 2026-11-19 — Refine initial design document

- **Time spent:** 0.1 hours (6 minutes)
- **Goals:** Simplify the initial design document as requested.
- **Work completed:** Removed the references and assumptions section from `initial_design.md`.
- **Files / features changed:** `initial_design.md`, `project_log.md`
- **Decisions / notes:** The design document keeps the project summary, diagrams, and implementation plan without the separate references section.
- **Blockers:** None.
- **Next steps:** Confirm the domain's existing host and begin application setup.

### Session 5 — 2026-11-19 (late entry) — Competitor research for family-history products

- **Time spent:** 2 hours (user-reported)
- **Goals:** Become familiar with existing products, especially premium products focused on family history.
- **Work completed:** Researched competing family-history products to understand the current market and the experience offered by higher-end services.
- **Files / features changed:** `project_log.md` only.
- **Decisions / notes:** No specific product names or feature decisions were recorded in this late entry.
- **Blockers:** None.
- **Next steps:** Use the research findings when reviewing DustSpeakers's product direction and differentiation.

### Session 6 — 2026-11-23 — Build DustSpeakers application foundation

- **Time spent:** 1 hour (estimated active project work)
- **Goals:** Start implementing the planned product and complete as much of the foundation as possible before connecting external accounts.
- **Work completed:** Scaffolded the Next.js app; built the sign-in entry screen, persona picker, persona create/edit pages, text upload UI, persona chat UI, and API routes for persona updates, text chunking/embedding, and source-grounded answers. Added the Supabase schema and owner-only row-level security/storage policies, configuration example, and setup guide. Confirmed lint, TypeScript, and Webpack production build succeed.
- **Files / features changed:** `web/`, `project_log.md`
- **Decisions / notes:** App is under `web/` and configured with `/DustSpeakers` as its base path. Supabase and OpenAI credentials are intentionally not committed. The Supabase migration must be applied before live account/data flows can work.
- **Blockers:** Need a Supabase project URL and public key, an OpenAI API key, and the name/configuration of the current domain host to complete OAuth and deployment.
- **Next steps:** Create the Supabase project and apply `web/supabase/migrations/0001_initial_schema.sql`; configure Google OAuth; add local environment variables; identify hosting provider.

### Session 7 — 2026-11-23 — Support Supabase publishable key

- **Time spent:** 0.1 hours (6 minutes)
- **Goals:** Make the app accept the Supabase key format available in the user's project settings.
- **Work completed:** Updated browser, server, and session-refresh clients to accept `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, while retaining support for the legacy anon-key variable. Updated the environment example and setup guide.
- **Files / features changed:** Supabase client configuration, `.env.example`, `README.md`, `project_log.md`
- **Decisions / notes:** Use the Supabase URL without escape backslashes and the publishable key variable name in `.env.local`.
- **Blockers:** OpenAI key and Google OAuth still need configuration.
- **Next steps:** Save the corrected Supabase URL and complete publishable key in `web/.env.local`; then configure Google OAuth and OpenAI.

---

### Session 8 — 2026-11-23 — Connect DustSpeakers to hosted website

- **Time spent:** 1 hour (estimated active project work)
- **Goals:** Connect DustSpeakers to the existing GitHub Pages website, support email/password and Google sign-in, and prepare the Supabase AI backend.
- **Work completed:** Added the DustSpeakers sign-in and persona screens to the Vite site at `/DustSpeakers/`; wired Supabase Auth, profile image and text-file storage, saved chat history, and calls to authenticated Edge Functions. Added server-side functions for chunking and embedding uploads and generating source-grounded answers. Added the top navigation button, a static route for GitHub Pages, workflow environment wiring, local public Supabase configuration, and setup documentation. The production site build succeeds.
- **Files / features changed:** Website repository `vite-calvinmerrell.com/` app, workflow, and README; `web/supabase/functions/`, `web/supabase/config.toml`, `web/README.md`, and `project_log.md`.
- **Decisions / notes:** Supabase Auth handles passwords; the app does not store plaintext passwords in project tables. The OpenAI key stays server-side and must be added as a Supabase Edge Function secret. GitHub Pages requires the Supabase URL and publishable key as GitHub Actions secrets.
- **Blockers:** Before production works, apply the database migration, deploy both Edge Functions, add the OpenAI secret in Supabase, configure Google OAuth and Supabase redirect URLs, and add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to website repository Actions secrets. Publishing the website requires pushing its `main` branch, which triggers deployment.
- **Next steps:** Complete the external Supabase and Google settings, add the website Actions secrets, then publish the website changes.

### Session 9 — 2026-11-23 — Deploy DustSpeakers website

- **Time spent:** 0.2 hours (12 minutes)
- **Goals:** Finish the website setup and deploy DustSpeakers while deferring Google sign-in.
- **Work completed:** Added the Supabase project URL and publishable key to the website repository's GitHub Actions secrets; built and pushed the pending website commit to `main`; confirmed the GitHub Pages workflow succeeded and `/DustSpeakers/` returns HTTP 200.
- **Files / features changed:** Website repository deployment and Actions secrets; `project_log.md`.
- **Decisions / notes:** Email/password sign-in is available in the deployed frontend. Google OAuth remains deferred as requested. The production frontend is live at `https://calvinmerrell.com/DustSpeakers/`.
- **Blockers:** The Supabase CLI has no access token on this device, so the database migration and `process-document` / `ask-persona` Edge Functions could not be applied or deployed. The OpenAI key still needs to be added as a Supabase Edge Function secret.
- **Next steps:** Authenticate the Supabase CLI with `npx supabase login`, then apply the migration, deploy both functions, and set the OpenAI secret. Google OAuth can be configured later if desired.

### Session 10 — 2026-11-23 — Fix production email confirmation redirect

- **Time spent:** 0.1 hours (6 minutes)
- **Goals:** Stop new production account confirmation emails from falling back to a localhost URL.
- **Work completed:** Updated signup to pass the current DustSpeakers URL as Supabase's email redirect; updated setup documentation to use the production app URL as the Supabase Site URL and retain localhost only as a development redirect. Built and deployed the website; the deployment succeeded and the live route returns HTTP 200.
- **Files / features changed:** Website repository signup flow and README; `web/README.md`; `project_log.md`.
- **Decisions / notes:** Google OAuth remains deferred. The app now requests `https://calvinmerrell.com/DustSpeakers/` for confirmations created on production.
- **Blockers:** Supabase Auth URL Configuration has not been verified directly because Supabase CLI access is not configured on this device. Ensure the production URL is present in the allowed redirect list; the frontend cannot override a redirect rejected by Supabase.
- **Next steps:** Authenticate the Supabase CLI with `npx supabase login`; verify Supabase Auth URL settings; apply the migration, deploy both Edge Functions, and add the OpenAI secret.

### Session 11 — 2026-11-23 — Verify deployed localhost references

- **Time spent:** 0.1 hours (6 minutes)
- **Goals:** Check whether localhost URLs remain active in the deployed DustSpeakers frontend.
- **Work completed:** Scanned the website source and production bundle. Confirmed the live bundle includes the configured Supabase project URL and publishable key, the signup email redirect option, and the DustSpeakers production path. The remaining localhost literals are generic router and Supabase SDK fallbacks; the app does not use localhost as its configured production URL.
- **Files / features changed:** `project_log.md`.
- **Decisions / notes:** The current Supabase Auth Site URL and allowed redirect list are separate dashboard settings and could not be inspected without Supabase project access. No confirmation email was sent as part of this check.
- **Blockers:** Supabase CLI access token is still missing, so the Auth URL configuration cannot be verified and backend setup remains pending.
- **Next steps:** Authenticate the Supabase CLI with `npx supabase login`; verify the production Auth redirect allowlist and finish the database/function setup.

### Session 12 — 2026-11-23 — Apply Supabase production setup

- **Time spent:** 0.2 hours (12 minutes)
- **Goals:** Resolve the deployed Storage “Bucket not found” error and finish the Supabase backend setup.
- **Work completed:** Applied the schema, private Storage buckets, and owner-only Storage policies to the `DustSpeakers-Database` production project. Fixed the pgvector operator qualification required by the search function. Added `OPENAI_API_KEY` as an Edge Function secret and deployed `process-document` and `ask-persona`; both report active.
- **Files / features changed:** `web/supabase/migrations/0001_initial_schema.sql`; Supabase production schema, buckets, policies, functions, and secret; `project_log.md`.
- **Decisions / notes:** The migration’s SQL function clears `search_path`, so pgvector operators are explicitly schema-qualified. Verified that `personas`, `documents`, the search function, both buckets, and their owner-only policies exist.
- **Blockers:** The Supabase Auth Site URL and allowed redirect list have not been verified directly. Google OAuth remains deferred.
- **Next steps:** Retry image/text uploads in the production app, then configure the Auth redirect settings if confirmation emails still return to localhost.

### Session 13 — 2026-11-23 — Fix persona table permissions

- **Time spent:** 0.1 hours (6 minutes)
- **Goals:** Resolve the production `permission denied for table personas` error.
- **Work completed:** Confirmed the app tables had RLS enabled but no SQL privileges for the `authenticated` role. Granted the required table operations on personas, documents, chunks, conversations, and messages. Verified the grants are present and RLS remains enabled.
- **Files / features changed:** `web/supabase/migrations/0001_initial_schema.sql`; Supabase production table privileges; `project_log.md`.
- **Decisions / notes:** Existing owner-only RLS policies remain the row-level access control; the grants allow authenticated requests to reach those policies.
- **Blockers:** A signed-in persona submission was not available to test from this session.
- **Next steps:** Retry submitting a persona in the production app and report any remaining error.

### Session 14 — 2026-11-23 (late entry) — Refine ERD visual and explain architecture

- **Time spent:** Not recorded (excluded from total; the chat did not establish a reliable duration)
- **Goals:** Make the ERD easier to read and prepare a concise explanation of the project's main technology.
- **Work completed:** Improved text contrast on the ERD's light background while preserving its structure. Wrote a five-sentence explanation of the retrieval-augmented generation flow, including text passages, embeddings, source matching, citations, and Supabase's role.
- **Files / features changed:** `mermaid-diagram-readable.png`; architecture explanation provided in chat.
- **Decisions / notes:** No project behavior or ERD structure changed. The work is documented here, but no time was added to the recorded total.
- **Blockers:** None.
- **Next steps:** None recorded.

### Session 15 — 2026-11-30 — Final project presentation preparation

- **Time spent:** About 1 hour (estimated)
- **Goals:** Prepare for the final project presentation.
- **Work completed:** Prepared the final project presentation.
- **Files / features changed:** Presentation materials.
- **Decisions / notes:** Time is approximate, as requested.
- **Blockers:** None.
- **Next steps:** Present the final project.

### Session 16 — 2026-11-30 — Advertising and idea development

- **Time spent:** About 2 hours (estimated)
- **Goals:** Develop advertising ideas for the final project.
- **Work completed:** Worked on advertising and idea development for the project.
- **Files / features changed:** Advertising and idea development materials.
- **Decisions / notes:** Time is approximate, as requested.
- **Blockers:** None.
- **Next steps:** Refine the advertising ideas for presentation or use.

### Session 17 — 2026-11-30 — Troubleshooting and user testing

- **Time spent:** 4 hours
- **Goals:** Troubleshoot the project and test it with users.
- **Work completed:** Troubleshot the project and conducted user testing.
- **Files / features changed:** Project fixes and user-testing materials.
- **Decisions / notes:** None.
- **Blockers:** None.
- **Next steps:** Apply any remaining fixes identified during testing.

### Session 18 — 2026-12-06 — MemorialMapper partnership and product planning

- **Time spent:** 1 hour (user-reported)
- **Goals:** Pitch and plan potential product adaptation and partnership opportunities with the MemorialMapper owner.
- **Work completed:** Discussed a potential future deal, adapting DustSpeakers to better meet MemorialMapper’s business needs, using MemorialMapper data to create more personas, and possible funding for product deployment.
- **Files / features changed:** None.
- **Decisions / notes:** No deal, data access, or funding commitment recorded.
- **Blockers:** None.
- **Next steps:** Clarify business requirements, potential data access, and a funding path.

### Session 19 — 2026-12-07 — Add persona sources and deploy website update

- **Time spent:** About 30 minutes (estimated)
- **Goals:** Let users add persona information by pasting stories and uploading common document formats, then publish the change to the live website.
- **Work completed:** Added titled story pasting and support for `.txt`, `.md`, and Word `.docx` uploads in the live Vite frontend. Word files are text-extracted, and pasted, TXT, and Markdown content is sent through the existing private storage and indexing flow. Updated the project documentation and English DustSpeakers article. Built the site, pushed the update to `main`, confirmed the GitHub Pages workflow succeeded, and verified the new options are present in the live app bundle.
- **Files / features changed:** `vite-calvinmerrell.com/src app component`, `vite-calvinmerrell.com/src app stylesheet`, package files, website README and DustSpeakers article; `project_log.md`.
- **Decisions / notes:** Google Docs can be pasted or downloaded as `.docx`; direct Google Drive import is not included.
- **Blockers:** None.
- **Next steps:** None recorded.

### Session 20 — 2026-12-07 — Project discussion with Hyrum

- **Time spent:** 30 minutes (user-reported)
- **Goals:** Discuss the project with Hyrum.
- **Work completed:** Project discussion with Hyrum at 12:00 PM.
- **Files / features changed:** None.
- **Decisions / notes:** No specific decisions recorded.
- **Blockers:** None.
- **Next steps:** None recorded.

### Session 21 — 2026-12-08 — Discuss whole-document retrieval

- **Time spent:** 31 minutes (elapsed discussion time, measured from the first message in this discussion using chat timestamps)
- **Goals:** Understand how the two-repository setup works and how DustSpeakers could return complete documents or larger source passages on request.
- **Work completed:** Reviewed the roles of the live `calvinmerrell.com` frontend, the DustSpeakers project repository, and Supabase. Explained passage chunking and semantic retrieval, then discussed a direct full-source mode that returns saved text or ordered passages when explicitly requested. The user reported that typed story input worked well.
- **Files / features changed:** `project_log.md` only.
- **Decisions / notes:** Full-document retrieval is a proposed feature and has not been implemented. The 31-minute duration is elapsed discussion time; the user's earlier hands-on story test is not included because its duration was not provided.
- **Blockers:** None.
- **Next steps:** Revisit full-document and larger-passage retrieval later.

### Session 22 — 2026-12-09 — Implement quote-derived writing-style profiles

- **Time spent:** About 28 minutes (elapsed active implementation and deployment time, measured using chat timestamps)
- **Goals:** Make persona responses reflect writing patterns in direct source quotations without relying on user-written style notes or demographic assumptions.
- **Work completed:** Added automatic extraction and attribution of direct quotes, an evidence-thresholded style profile, owner-readable quote/profile storage, first-chat backfill for existing sources, and style-only prompt guidance. Applied the additive profile migration and deployed both updated Edge Functions to production; verified both report active.
- **Files / features changed:** `web/supabase/functions/_shared/voice-profile.ts`, `web/supabase/functions/process-document/index.ts`, `web/supabase/functions/ask-persona/index.ts`, `web/supabase/migrations/0002_persona_voice_profiles.sql`, `web/README.md`; production Supabase schema.
- **Decisions / notes:** A profile requires at least five attributed quotes and 150 words. Retrieved passages remain the evidence for factual answers. Both production functions are active.
- **Blockers:** None.
- **Next steps:** Try a persona with enough directly attributed quotes and check that style changes while factual answers still cite retrieved sources.

### Session 23 — 2026-12-09 — DustSpeakers deployment, safeguards, and UI refinements

- **Time spent:** About 54 minutes (estimated from active project task timestamps; idle gaps excluded)
- **Goals:** Address production configuration, safety, and usability issues; refine the live DustSpeakers interface.
- **Work completed:** Updated Supabase Auth redirect settings for the production DustSpeakers URL. Fixed portrait replacement ordering and the Ask button's loading cursor. Reviewed project behavior and discussed API-credit safeguards. Made the Source Library and Add their words sections independently collapsible by default, added collapsed Sources dropdowns to chat citations, and made conversations open at the newest message. Built and deployed the website updates.
- **Files / features changed:** Live website repository `vite-calvinmerrell.com/src app component` and `src app stylesheet`; production Supabase Auth URL configuration; `project_log.md`.
- **Decisions / notes:** Credit safeguards were recommended but not implemented. The confirmation-email test was not sent; it would require creating a temporary test account. The UI changes were deployed to `calvinmerrell.com/DustSpeakers`.
- **Blockers:** Confirmation-email test remains pending; no temporary account was created.
- **Next steps:** Implement server-side usage limits and spend tracking; test the confirmation email and signed-in UI flows when appropriate.

### Session 24 — 2026-12-09 to 2026-12-10 — Review and deploy authentication improvements

- **Time spent:** About 50 minutes (estimated active work across this session)
- **Goals:** Investigate conversation persistence, add email password recovery, and simplify the sign-in and account-creation experience.
- **Work completed:** Reviewed the conversation save and reload flow plus available Supabase logs. Found that chat refresh ignores read errors, which could make saved conversations appear missing; could not reproduce against the account because the live app was signed out. Added email-based password reset and a new-password recovery screen, then separated sign-in and account creation into distinct views. Pushed the changes and confirmed the GitHub Pages deployment succeeded; verified both auth views on the live site.
- **Files / features changed:** Website repository `vite-calvinmerrell.com/src app component` and `src app stylesheet`; GitHub Pages deployment; `project_log.md`.
- **Decisions / notes:** Password reset uses the existing production DustSpeakers redirect and a neutral response message. Sign-in remains the default view; account creation is available through a link. The conversation reload issue remains unconfirmed and unfixed.
- **Blockers:** Could not inspect the signed-in account or reproduce the conversation issue while the live app was signed out.
- **Next steps:** Check the conversation reload errors after signing in; consider surfacing failures from the chat refresh queries.

### Session 25 — 2026-12-10 — Fix chat history and launch public Harold demo

- **Time spent:** About 55 minutes of active development, deployment, and review, plus 5 minutes of user testing (about 1 hour total; estimated)
- **Goals:** Fix chat history after refresh, make Enter submit a question, and provide a public, read-only Harold demo from the sign-in page.
- **Work completed:** Changed history loading to fetch the latest 80 messages, fixed the chat input so Enter sends and Shift+Enter adds a newline, and deployed those changes with the public demo. Added a separate Harold demo route and sign-in link. Added a dedicated public Edge Function, fixed-persona retrieval, non-persistent visitor chats, per-IP daily limits, and a global daily cap. Applied the Supabase migration, deployed the function and website, and verified a sample fishing question returned a cited answer and the temporary conversation cleared after refresh. Reviewed SQL injection and prompt-injection protections.
- **Files / features changed:** `vite-calvinmerrell.com/src app component`, `vite-calvinmerrell.com/src app stylesheet`, `vite-calvinmerrell.com/src/HaroldDemoPage.tsx`; `web/supabase/functions/ask-harold-demo/index.ts`, `web/supabase/migrations/0003_public_harold_demo.sql`, `web/supabase/config.toml`; production Supabase schema and Edge Function.
- **Decisions / notes:** Demo questions are limited to 5 per IP address per day and 100 total per day. A question is limited to 500 characters, generated output is capped, and visitor chat history is not saved. The 5-question quota is shared by people on the same IP address. Website commit `c0f9e3e` and backend commit `6a54cd6` were pushed; GitHub Pages completed successfully.
- **Blockers:** None.
- **Next steps:** Review demo usage before changing the limits.

### Session 26 — 2026-12-10 — Rename the product to DustSpeakers and deploy

- **Time spent:** About 2 hours (user-reported)
- **Goals:** Choose and begin using the DustSpeakers name, work on purchasing a new domain name, and update and deploy the website rebrand.
- **Work completed:** Spent time on the new domain purchase and the broader product rename. Updated the live site's branding, navigation, route, translated articles, page metadata, and project documentation. Added a redirect from the previous route so existing links and authentication parameters continue to work. Pushed website commit `4a1d713` and confirmed GitHub Pages deployment succeeded. Verified the new route, previous-route redirect, and the deployed Google Analytics tag.
- **Files / features changed:** Website repository app and stylesheet, `App.tsx`, `SiteHeader.tsx`, `HaroldDemoPage.tsx`, translated persona articles, `vite.config.ts`, and website README; local `initial_design.md`, `web/README.md`, `web/.env.example`, `web/next.config.ts`, app pages, and `project_log.md`.
- **Decisions / notes:** The product name is DustSpeakers. The previous site path remains as a redirect and as the existing Supabase authentication callback. The specific new domain name was not recorded in this entry.
- **Blockers:** None.
- **Next steps:** Decide whether to move the site to the new domain and update DNS, hosting, and authentication settings when ready.

### Session 27 — 2026-12-10 — Deploy DustSpeakers to its new domain

- **Time spent:** About 45 minutes total (estimated active work, including 15 minutes of user product testing)
- **Goals:** Set up the separate DustSpeakers GitHub Pages site on `dustspeakers.com` while keeping `calvinmerrell.com` unchanged, verify the new site, and discuss follow-up website improvements.
- **Work completed:** Published the separate project-repository site to GitHub Pages and configured the domain's DNS records. Confirmed the site content is being served by GitHub Pages and the DNS records resolve. Checked HTTPS status; GitHub Pages was still validating DNS and provisioning the certificate. Discussed recommendations for improving the website, including a clearer Harold demo, a “How it works” section, privacy information, family-document examples, an accessible first-use guide, and a feedback link. Included 15 minutes of user testing time as requested.
- **Files / features changed:** GitHub Pages deployment and Route 53 DNS configuration; `project_log.md`.
- **Decisions / notes:** `calvinmerrell.com` remains unchanged. The new domain serves the separate DustSpeakers project site. HTTPS certificate provisioning was pending at the end of the session; allow up to an hour for HTTPS and up to 24 hours for DNS propagation before troubleshooting.
- **Blockers:** HTTPS certificate not yet provisioned.
- **Next steps:** Recheck HTTPS availability after DNS validation; investigate GitHub Pages DNS/certificate status if HTTPS remains unavailable after 24 hours.

### Session 28 — 2026-12-10 — Review persona voice profiles and project priorities

- **Time spent:** About 10 minutes (estimated active review and discussion)
- **Goals:** Understand how persona voice profiles shape answers and identify the most useful next improvements for DustSpeakers.
- **Work completed:** Traced how uploaded-source quotes are attributed and summarized into a voice profile, when a ready profile is added to signed-in persona answers, and how retrieved passages separately ground answer content. Reviewed the profile’s evidence thresholds and limitations, including that the public Harold demo does not appear to use this profile path. Discussed next priorities: signed-in AI usage limits, clearer source retrieval options, family data controls, authentication checks across both domains, and a small answer-quality checklist.
- **Files / features changed:** None; code review and planning discussion only.
- **Decisions / notes:** Voice profiles currently guide wording when a ready profile exists; they do not supply factual evidence. A useful follow-up would be to show the profile traits alongside their supporting quotes so users can inspect and correct attribution.
- **Blockers:** None.
- **Next steps:** Consider implementing signed-in query-cost safeguards first, then make voice profiles inspectable and improve source retrieval choices.

### Session 29 — 2026-12-10 — Research AI voice mimicry and write promotional article

- **Time spent:** 2 hours (user-reported)
- **Goals:** Research AI agent voice mimicking and prepare an article to deploy alongside an advertisement.
- **Work completed:** Researched AI agent voice mimicking and wrote an article intended for deployment with an advertisement.
- **Files / features changed:** Article and advertisement materials; deployment destination not specified.
- **Decisions / notes:** The article is intended to accompany an advertisement for DustSpeakers.
- **Blockers:** None reported.
- **Next steps:** Deploy the article with its advertisement when the destination and campaign are ready.

### Session 30 — 2026-12-10 — Fix deployment and file-access issues

- **Time spent:** 1 hour (user-reported)
- **Goals:** Resolve issues with the deployment pipeline, agent deployment, and access to project files.
- **Work completed:** Spent an hour fixing deployment-pipeline and agent-deployment problems and troubleshooting project file access.
- **Files / features changed:** Deployment pipeline and agent deployment configuration; project file-access setup. Specific files were not recorded.
- **Decisions / notes:** None recorded.
- **Blockers:** None reported.
- **Next steps:** Continue project work using the restored deployment and file access.

### Session 31 — 2026-12-10 — Final report and submission preparation

- **Time spent:** 2 hours (user-reported)
- **Goals:** Prepare the CS 452 final report, organize project links and submission details, and document both DustSpeakers domains for final review.
- **Work completed:** Wrote and pushed the final report with the project summary, diagrams, four key learnings, AI integration and development process, personal motivation, and engineering notes. Added a project README and synchronized the documented domain setup. Prepared a class-channel post draft for the user to post. The report names the public Harold demo, links the GitHub repository, and records the choice “yes, share.”
- **Files / features changed:** README.md, docs/final_report.md, initial_design.md, project_log.md, web documentation and app configuration, and the Harold demo CORS allowlist.
- **Decisions / notes:** The class-channel post has not yet been published; add its URL to the report after posting. The standalone Vite site and Next.js prototype builds succeeded. Recent GitHub Pages builds for both domain repositories succeeded. The code change allowing the Harold demo from dustspeakers.com was pushed, but the Supabase CLI requires explicit confirmation before deploying that Edge Function to production. GitHub Pages reports DNS validation in progress for dustspeakers.com; its A and CNAME records match the expected configuration, but the HTTPS certificate has not yet been issued.
- **Blockers:** Supabase production deployment is awaiting confirmation. HTTPS for dustspeakers.com remains pending certificate issuance.
- **Next steps:** Publish the class-channel post and add its URL. Recheck the domain certificate and finish the Supabase Edge Function deployment when approved.

### Session 32 — 2026-12-11 — User testing and holiday-memory ideas

- **Time spent:** 2 hours (user-reported)
- **Goals:** Test DustSpeakers with its primary user and gather ideas for making family memories feel more personal and timely.
- **Work completed:** Conducted a positive user-testing session and discussed how the product could better capture recurring family traditions, especially holiday traditions.
- **Files / features changed:** User testing and product planning; no code changes recorded.
- **Decisions / notes:** Explore ways to let families record traditions such as Christmas and Easter memories. Consider a seasonal experience that makes it natural to revisit Christmas memories around Christmas and Easter memories around Easter, while keeping the underlying memories available year-round.
- **Blockers:** None reported.
- **Next steps:** Sketch and evaluate a respectful, user-controlled seasonal memories feature; avoid making the AI imply that an ancestor is actually present or speaking.

## Session Entry Template

Copy this section for each new work session and fill it in with the work completed.

### Session N — YYYY-MM-DD — Short description

- **Time spent:** X hours (actual)
- **Goals:**
- **Work completed:**
- **Files / features changed:**
- **Decisions / notes:**
- **Blockers:** None / describe
- **Next steps:**

---

## Effort Summary

| Measure | Total |
|---|---:|
| Recorded project work | 30 hours 42 minutes (30.70 hours) |
| Target | 30–40 hours |

Update the recorded total after each work session. Exclude administrative setup such as creating this log unless it is part of substantive project work.
