# DustSpeakers standalone site

This folder builds the independent DustSpeakers app hosted from the `Nivlac17/452-Final-Project` repository on GitHub Pages. It deploys to `https://dustspeakers.com/` and does not change the separate CalvinMerrell.com website.

Use the same Supabase project as the CalvinMerrell.com DustSpeakers app. That keeps accounts, personas, source documents, and conversations shared between both domains.

## GitHub Pages configuration

The repository's Pages source should be set to **GitHub Actions**. The deploy workflow reads two public configuration values from **Settings → Secrets and variables → Actions → Variables**:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

They are embedded in the browser app by design. Do not use a Supabase service-role key or the OpenAI secret here. The workflow stops before deployment when either public value is missing.

After adding these variables, rerun **Deploy DustSpeakers to GitHub Pages** from the Actions tab.

## Supabase authentication

Add `https://dustspeakers.com/` to Supabase Authentication → URL Configuration → Redirect URLs. The app sends sign-in, sign-up confirmation, Google sign-in, and password-recovery callbacks to the root of this domain.

## Domain DNS

At the domain registrar, point the apex `@` to GitHub Pages with the four `A` records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`. Optionally add the four IPv6 `AAAA` records listed in GitHub's custom-domain documentation. For `www`, add a `CNAME` record to `Nivlac17.github.io`. DNS changes can take time to propagate; enable HTTPS in Pages after GitHub finishes the DNS check.
