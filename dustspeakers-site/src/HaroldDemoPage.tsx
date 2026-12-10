import { type FormEvent, useEffect, useRef, useState } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ArrowLeft, ArrowUp, LoaderCircle, Sparkles } from 'lucide-react';

type DemoSource = { label: string; fileName: string; passage: number; excerpt: string };
type DemoMessage = { id: string; role: 'user' | 'assistant'; content: string; sources?: DemoSource[] };

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const supabase: SupabaseClient | null = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export default function HaroldDemoPage() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<DemoMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = messagesRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [messages, busy]);

  async function askHarold(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt || busy) return;
    if (!supabase) { setError('The demo is not configured yet. Please try again later.'); return; }

    setBusy(true);
    setQuestion('');
    setError('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('ask-harold-demo', { body: { question: prompt } });
      if (invokeError) {
        let message = invokeError.message;
        try {
          const response = (invokeError as { context?: Response }).context;
          const body = response ? await response.clone().json() as { error?: string } : null;
          if (body?.error) message = body.error;
        } catch { /* Use the function client's message when no JSON response is available. */ }
        throw new Error(message);
      }
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: 'user', content: prompt },
        { id: crypto.randomUUID(), role: 'assistant', content: String(data?.answer ?? 'I could not form an answer from the available writing.'), sources: (data?.sources ?? []) as DemoSource[] },
      ]);
    } catch (cause) {
      setQuestion(prompt);
      setError(cause instanceof Error ? cause.message : 'The demo could not answer that. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="pb-app pb-demo-page">
    <header className="pb-topline pb-demo-topline"><a className="pb-brand" href="/"><span>D</span> DustSpeakers</a><a className="pb-secondary" href="/">Sign in</a></header>
    <section className="pb-demo-intro">
      <div className="pb-eyebrow"><Sparkles size={13} /> Public read-only demo</div>
      <div className="pb-demo-title"><div className="pb-demo-avatar" aria-hidden="true">H</div><div><h1>Meet Harold Merrell</h1><p>Great Grandpa · A life in North East Utah</p></div></div>
      <p className="pb-demo-description">Ask a question about Harold’s life and stories. Answers are AI-generated interpretations grounded in selected source material; this is not Harold himself.</p>
    </section>
    <section className="pb-demo-chat" aria-label="Ask Harold">
      <div className="pb-chat-heading"><div><h2>Ask Harold</h2><p>Try a question about family, work, fishing, or growing up.</p></div><Sparkles size={18} /></div>
      <div className="pb-demo-messages" ref={messagesRef} aria-live="polite">
        {!messages.length && <div className="pb-chat-empty">Your conversation will appear here.<br />Ask Harold a question to begin.</div>}
        {messages.map((message) => <article className={`pb-bubble ${message.role}`} key={message.id}>{message.content}{!!message.sources?.length && <details className="pb-citations"><summary>Sources</summary><div className="pb-citation-list">{message.sources.map((source) => <span key={`${source.label}-${source.fileName}-${source.passage}`} title={source.excerpt}>{source.label} · {source.fileName}, passage {source.passage}</span>)}</div></details>}</article>)}
        {busy && <article className="pb-bubble assistant"><LoaderCircle className="pb-spin" size={14} /> Looking through Harold’s stories…</article>}
      </div>
      <form className="pb-ask" onSubmit={askHarold}><textarea value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} placeholder="Ask Harold something…" rows={1} maxLength={500} aria-label="Your question for Harold" /><button className="pb-primary" disabled={busy || !question.trim()} aria-busy={busy}><ArrowUp size={16} />Ask</button></form>
      {error && <p className="pb-error" role="alert">{error}</p>}
      <p className="pb-demo-limits">No account needed. Questions are limited per visitor and across the demo each day. Your demo conversation is not saved.</p>
    </section>
    <footer className="pb-footer pb-demo-footer"><a href="/">Build your own persona</a><span> · </span>Harold’s demo is read-only; visitors can’t edit his persona or add sources.</footer>
  </main>;
}
