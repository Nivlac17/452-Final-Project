import { type FormEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import { ArrowLeft, ArrowRight, ArrowUp, ChevronDown, FilePlus2, FileText, LoaderCircle, Pencil, Plus, Sparkles, UserRound, X } from 'lucide-react';
import './DustSpeakers.css';
import HaroldDemoPage from './HaroldDemoPage';

type Persona = { id: string; user_id: string; name: string; description: string; relationship: string; image_path: string | null; created_at: string };
type DocumentRow = { id: string; file_name: string; status: string; chunk_count: number; uploaded_at: string };
type Source = { label: string; fileName: string; passage: number; excerpt: string };
type Message = { id: string; role: 'user' | 'assistant'; content: string; sources?: Source[] };
type PersonaForm = { name: string; relationship: string; description: string; image?: File | null; textFiles?: File[] };

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const supabase: SupabaseClient | null = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

function labelError(error: unknown) {
  if (error && typeof error === 'object' && 'message' in error) return String(error.message);
  return 'Something went wrong. Please try again.';
}

export default function DustSpeakersApp() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(Boolean(supabase));
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [images, setImages] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<Persona | null>(null);
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [sourcesExpanded, setSourcesExpanded] = useState(false);
  const [wordsExpanded, setWordsExpanded] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [view, setView] = useState<'home' | 'create' | 'detail'>('home');
  const [editing, setEditing] = useState(false);
  const [sourceMode, setSourceMode] = useState<'paste' | 'file'>('paste');
  const [storyTitle, setStoryTitle] = useState('');
  const [storyText, setStoryText] = useState('');
  const [busy, setBusy] = useState(false);
  const [chatBusy, setChatBusy] = useState(false);
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [email, setEmail] = useState('');
  const [authMode, setAuthMode] = useState<'sign-in' | 'create-account'>('sign-in');
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryComplete, setRecoveryComplete] = useState(false);

  const refreshPersonas = useCallback(async () => {
    if (!supabase || !user) return;
    const { data, error: loadError } = await supabase.from('personas').select('*').order('created_at', { ascending: false });
    if (loadError) { setError(loadError.message); return; }
    const rows = (data ?? []) as Persona[];
    setPersonas(rows);
    const signed: Record<string, string> = {};
    for (const persona of rows) {
      if (!persona.image_path) continue;
      const { data: image } = await supabase.storage.from('persona-images').createSignedUrl(persona.image_path, 3600);
      if (image?.signedUrl) signed[persona.id] = image.signedUrl;
    }
    setImages(signed);
  }, [user]);

  const refreshDocumentsAndChat = useCallback(async (persona: Persona) => {
    if (!supabase || !user) return;
    const [{ data: docs, error: docsError }, { data: conversations, error: conversationsError }] = await Promise.all([
      supabase.from('documents').select('id,file_name,status,chunk_count,uploaded_at').eq('persona_id', persona.id).order('uploaded_at', { ascending: false }),
      supabase.from('conversations').select('id').eq('persona_id', persona.id).order('created_at', { ascending: false }).limit(1),
    ]);
    if (docsError) setError(docsError.message);
    if (conversationsError) { setError(conversationsError.message); return; }
    setDocuments((docs ?? []) as DocumentRow[]);
    const conversation = conversations?.[0];
    setConversationId(conversation?.id ?? null);
    if (!conversation) { setMessages([]); return; }
    const { data: rows, error: messagesError } = await supabase.from('messages').select('id,role,content,sources').eq('conversation_id', conversation.id).order('created_at', { ascending: false }).limit(80);
    if (messagesError) { setError(messagesError.message); return; }
    setMessages((rows ?? []).reverse().map((row: any) => ({ id: row.id, role: row.role, content: row.content, sources: row.sources ?? [] })) as Message[]);
  }, [user]);

  useEffect(() => {
    if (!supabase) { setChecking(false); return; }
    supabase.auth.getUser().then(({ data }) => { setUser(data.user); setChecking(false); });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setRecoveryComplete(false);
        setError('');
        setNotice('');
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { void refreshPersonas(); }, [refreshPersonas]);
  useEffect(() => { if (selected && user) void refreshDocumentsAndChat(selected); }, [selected, user, refreshDocumentsAndChat]);

  useLayoutEffect(() => {
    if (view !== 'detail') return;
    const messagesContainer = messagesContainerRef.current;
    if (messagesContainer) messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }, [messages, chatBusy, selected?.id, view]);

  // Return authentication callbacks to this standalone DustSpeakers domain.
  const origin = useMemo(() => `${window.location.origin}/`, []);

  async function signInGoogle() {
    if (!supabase) return;
    setBusy(true); setError('');
    const { error: authError } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: origin } });
    if (authError) { setError(authError.message); setBusy(false); }
  }

  async function signInEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!supabase) return;
    const data = new FormData(event.currentTarget);
    const emailAddress = String(data.get('email') ?? '').trim(); const password = String(data.get('password') ?? '');
    setBusy(true); setError(''); setNotice('');
    const { error: authError } = await supabase.auth.signInWithPassword({ email: emailAddress, password });
    if (authError) setError(authError.message);
    setBusy(false);
  }

  async function sendPasswordReset() {
    if (!supabase) return;
    const emailAddress = email.trim();
    if (!emailAddress || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress)) {
      setError('Enter a valid email address above first.');
      setNotice('');
      return;
    }
    setBusy(true); setError(''); setNotice('');
    const { error: authError } = await supabase.auth.resetPasswordForEmail(emailAddress, { redirectTo: origin });
    if (authError) setError(authError.message);
    else setNotice('If an account exists for that email, reset instructions are on the way.');
    setBusy(false);
  }

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!supabase) return;
    const data = new FormData(event.currentTarget);
    const password = String(data.get('password') ?? '');
    const confirmation = String(data.get('confirmation') ?? '');
    if (password.length < 8) { setError('Use a password with at least 8 characters.'); return; }
    if (password !== confirmation) { setError('Those passwords do not match.'); return; }
    setBusy(true); setError(''); setNotice('');
    const { error: authError } = await supabase.auth.updateUser({ password });
    if (authError) setError(authError.message);
    else setRecoveryComplete(true);
    setBusy(false);
  }

  async function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!supabase) return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') ?? '').trim(); const password = String(data.get('password') ?? '');
    setBusy(true); setError(''); setNotice('');
    const { data: result, error: authError } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: origin } });
    if (authError) setError(authError.message);
    else if (result.session) setNotice('Account created. You are signed in.');
    else setNotice('Account created. Check your email to confirm it, then sign in.');
    setBusy(false);
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut(); setAuthMode('sign-in'); setSelected(null); setView('home'); setPersonas([]); setMessages([]);
  }

  async function savePersona(form: PersonaForm, existing?: Persona) {
    if (!supabase || !user) return null;
    const name = form.name.trim();
    if (!name) throw new Error('Enter a name for this persona.');
    let imagePath = existing?.image_path ?? null;
    let newImagePath: string | null = null;
    if (form.image && form.image.size > 0) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(form.image.type) || form.image.size > 5 * 1024 * 1024) throw new Error('Use a JPG, PNG, or WebP image under 5 MB.');
      const ext = form.image.type.split('/')[1];
      const nextPath = `${user.id}/${existing?.id ?? crypto.randomUUID()}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('persona-images').upload(nextPath, form.image, { contentType: form.image.type });
      if (uploadError) throw uploadError;
      imagePath = nextPath;
      newImagePath = nextPath;
    }
    if (existing) {
      const { data, error: updateError } = await supabase.from('personas').update({ name, description: form.description.trim(), relationship: form.relationship.trim(), image_path: imagePath }).eq('id', existing.id).select('*').single();
      if (updateError) {
        if (newImagePath) {
          const { error: cleanupError } = await supabase.storage.from('persona-images').remove([newImagePath]);
          if (cleanupError) console.error('Could not clean up the replacement persona image.', cleanupError.message);
        }
        throw updateError;
      }
      if (newImagePath && existing.image_path) {
        const { error: removeError } = await supabase.storage.from('persona-images').remove([existing.image_path]);
        if (removeError) console.error('Could not remove the replaced persona image.', removeError.message);
      }
      return data as Persona;
    }
    const { data, error: insertError } = await supabase.from('personas').insert({ user_id: user.id, name, description: form.description.trim(), relationship: form.relationship.trim(), image_path: imagePath }).select('*').single();
    if (insertError) throw insertError;
    return data as Persona;
  }

  async function uploadFiles(persona: Persona, files: File[]) {
    if (!supabase || !user) return;
    for (const file of files) {
      const extension = file.name.toLowerCase().split('.').pop();
      if (!extension || !['txt', 'md', 'docx'].includes(extension) || file.size > 10 * 1024 * 1024) throw new Error('Choose TXT, Markdown (.md), or Word (.docx) files under 10 MB each.');
      let text: string;
      if (extension === 'docx') {
        try {
          const { default: mammoth } = await import('mammoth');
          const extracted = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
          text = extracted.value;
        } catch {
          throw new Error(`Could not read ${file.name}. Download it again as a Word (.docx) document and retry.`);
        }
      } else {
        text = await file.text();
      }
      text = text.replace(/\0/g, '').trim();
      if (text.length < 20) throw new Error(`${file.name} does not contain enough readable text.`);
      if (text.length > 500_000) throw new Error(`${file.name} must contain under 500,000 characters.`);
      const docId = crypto.randomUUID();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
      const textName = `${safeName.replace(/\.[^.]+$/, '')}.txt`;
      const storagePath = `${user.id}/${persona.id}/${docId}-${textName}`;
      const textFile = new File([text], textName, { type: 'text/plain' });
      const { error: storageError } = await supabase.storage.from('persona-text').upload(storagePath, textFile, { contentType: 'text/plain' });
      if (storageError) throw storageError;
      const { error: docError } = await supabase.from('documents').insert({ id: docId, user_id: user.id, persona_id: persona.id, file_name: file.name.slice(0, 255), storage_path: storagePath, status: 'processing' });
      if (docError) { await supabase.storage.from('persona-text').remove([storagePath]); throw docError; }
      const { error: processError } = await supabase.functions.invoke('process-document', { body: { documentId: docId } });
      if (processError) {
        await supabase.from('documents').update({ status: 'failed', error_message: processError.message.slice(0, 400) }).eq('id', docId);
        throw new Error(`Could not index ${file.name}: ${processError.message}`);
      }
    }
  }

  async function submitPersona(event: FormEvent<HTMLFormElement>, existing?: Persona) {
    event.preventDefault(); if (!supabase) return;
    const data = new FormData(event.currentTarget);
    const image = data.get('image');
    const files = data.getAll('files').filter((entry): entry is File => entry instanceof File && entry.size > 0);
    const form: PersonaForm = { name: String(data.get('name') ?? ''), relationship: String(data.get('relationship') ?? ''), description: String(data.get('description') ?? ''), image: image instanceof File && image.size ? image : null };
    setBusy(true); setError(''); setNotice('');
    try {
      const persona = await savePersona(form, existing);
      if (!persona) throw new Error('Could not save this persona.');
      if (files.length) await uploadFiles(persona, files);
      setSelected(persona); setEditing(false); setView('detail');
      await refreshPersonas(); await refreshDocumentsAndChat(persona);
      setNotice(files.length ? 'Persona saved and text indexed.' : 'Persona saved.');
    } catch (cause) { setError(labelError(cause)); }
    finally { setBusy(false); }
  }

  async function uploadAdditional(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!selected || !supabase) return;
    const form = new FormData(event.currentTarget);
    const files = form.getAll('files').filter((entry): entry is File => entry instanceof File && entry.size > 0);
    if (!files.length) { setError('Choose at least one document.'); return; }
    setBusy(true); setError(''); setNotice('');
    try { await uploadFiles(selected, files); setNotice('New sources uploaded and indexed.'); event.currentTarget.reset(); await refreshDocumentsAndChat(selected); }
    catch (cause) { setError(labelError(cause)); await refreshDocumentsAndChat(selected); }
    finally { setBusy(false); }
  }

  async function addPastedStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!selected || !supabase) return;
    const title = storyTitle.trim(); const text = storyText.trim();
    if (!title || !text) { setError('Add a title and some story text.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const file = new File([text], `${title}.txt`, { type: 'text/plain' });
      await uploadFiles(selected, [file]);
      setStoryTitle(''); setStoryText('');
      setNotice('Story added and indexed.');
      await refreshDocumentsAndChat(selected);
    } catch (cause) { setError(labelError(cause)); await refreshDocumentsAndChat(selected); }
    finally { setBusy(false); }
  }

  async function askQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!selected || !supabase || !question.trim() || chatBusy) return;
    const prompt = question.trim(); setQuestion(''); setError(''); setChatBusy(true);
    let activeConversation = conversationId;
    try {
      if (!activeConversation) {
        const { data, error: conversationError } = await supabase.from('conversations').insert({ user_id: user!.id, persona_id: selected.id }).select('id').single();
        if (conversationError) throw conversationError;
        activeConversation = data.id; setConversationId(data.id);
      }
      const { error: userMessageError } = await supabase.from('messages').insert({ conversation_id: activeConversation, role: 'user', content: prompt });
      if (userMessageError) throw userMessageError;
      setMessages((current) => [...current, { id: `local-${Date.now()}`, role: 'user', content: prompt }]);
      const { data: result, error: functionError } = await supabase.functions.invoke('ask-persona', { body: { personaId: selected.id, question: prompt } });
      if (functionError) throw functionError;
      const answer = String(result?.answer ?? 'I could not form a grounded answer from the available writing.');
      const sources = (result?.sources ?? []) as Source[];
      const { data: saved, error: saveError } = await supabase.from('messages').insert({ conversation_id: activeConversation, role: 'assistant', content: answer, sources }).select('id').single();
      if (saveError) throw saveError;
      setMessages((current) => [...current, { id: saved.id, role: 'assistant', content: answer, sources }]);
    } catch (cause) { setQuestion(prompt); setError(labelError(cause)); }
    finally { setChatBusy(false); }
  }

  const isHaroldDemo = new URLSearchParams(window.location.search).get('demo') === 'harold';
  if (isHaroldDemo) return <HaroldDemoPage />;
  if (checking) return <main className="pb-app"><div className="pb-loading"><LoaderCircle className="pb-spin" />Loading DustSpeakers…</div></main>;
  if (!supabase) return <main className="pb-app"><section className="pb-auth-card"><div className="pb-brand"><span>D</span> DustSpeakers</div><h1>Keep their stories close.</h1><p>Connect Supabase to enable accounts, private personas, and searchable writing.</p><div className="pb-error">Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in the site’s local environment and GitHub Actions.</div></section></main>;
  if (recoveryMode) return <main className="pb-app"><section className="pb-auth-card"><div className="pb-brand"><span>D</span> DustSpeakers</div><div className="pb-eyebrow">Account recovery</div><h1>{recoveryComplete ? 'Password updated.' : 'Choose a new password.'}</h1><p>{recoveryComplete ? 'Your password has been changed. Continue to your persona library.' : 'Enter and confirm a new password to finish recovering your account.'}</p>{recoveryComplete ? <button className="pb-primary" onClick={() => { setRecoveryMode(false); setRecoveryComplete(false); setView('home'); }}>Continue to DustSpeakers</button> : <form className="pb-auth-form" onSubmit={updatePassword}><label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} required placeholder="At least 8 characters" /></label><label>Confirm new password<input name="confirmation" type="password" autoComplete="new-password" minLength={8} required placeholder="Enter the new password again" /></label><button className="pb-primary" disabled={busy}>{busy ? 'Updating password…' : 'Update password'}</button></form>}{error && <p className="pb-error" role="alert">{error}</p>}{notice && <p className="pb-notice" role="status">{notice}</p>}</section></main>;
  if (!user) return <main className="pb-app"><section className="pb-auth-card">
    <div className="pb-brand"><span>D</span> DustSpeakers</div>
    <div className="pb-eyebrow">A life, in their words</div>
    <h1>{authMode === 'sign-in' ? 'Keep their stories close.' : 'Create your account.'}</h1>
    <p>{authMode === 'sign-in' ? 'Build a thoughtful AI persona from the writing and memories you provide. Ask questions and see the words behind every answer.' : 'Start a private persona library from the writing and memories you provide.'}</p>
    {authMode === 'sign-in' ? <>
      <form className="pb-auth-form" onSubmit={signInEmail}>
        <label>Email<input name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" minLength={8} required placeholder="At least 8 characters" /></label>
        <button type="button" className="pb-text-button" onClick={sendPasswordReset} disabled={busy}>{busy ? 'Sending reset email…' : 'Forgot password?'}</button>
        <button className="pb-primary" disabled={busy}>{busy ? 'Please wait…' : 'Sign in with email'}</button>
      </form>
      <a className="pb-demo-cta" href="?demo=harold"><span><b>Try the public demo</b><small>Ask Harold a question · No account needed</small></span><ArrowRight size={16} /></a>
      <div className="pb-auth-switch"><span>New to DustSpeakers?</span><button type="button" className="pb-text-button" onClick={() => { setAuthMode('create-account'); setError(''); setNotice(''); }}>Create an account</button></div>
    </> : <>
      <form className="pb-auth-form" onSubmit={createAccount}>
        <label>Email<input name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" /></label>
        <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} required placeholder="At least 8 characters" /></label>
        <button className="pb-primary" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <div className="pb-auth-switch"><span>Already have an account?</span><button type="button" className="pb-text-button" onClick={() => { setAuthMode('sign-in'); setError(''); setNotice(''); }}>Sign in</button></div>
    </>}
    <div className="pb-or"><span>or</span></div>
    <button className="pb-google" onClick={signInGoogle} disabled={busy}><b>G</b> Continue with Google</button>
    {error && <p className="pb-error" role="alert">{error}</p>}{notice && <p className="pb-notice" role="status">{notice}</p>}
    <p className="pb-disclaimer">AI answers are best guesses grounded in the writing you upload.</p>
  </section></main>;

  return <main className="pb-app">
    <div className="pb-topline"><div className="pb-brand"><span>D</span> DustSpeakers</div><div className="pb-account"><span>{user.email}</span><button onClick={signOut}>Sign out</button></div></div>
    {view === 'home' && <><section className="pb-hero"><div className="pb-eyebrow"><Sparkles size={13} /> Your people, remembered</div><h1>Who would you like<br />to spend time with?</h1><p>Choose a persona to ask a question, revisit their stories, or add more of what they shared.</p></section><div className="pb-section-heading"><div><h2>Your personas</h2><p>{personas.length} {personas.length === 1 ? 'story' : 'stories'} in your collection</p></div></div><section className="pb-grid"><button className="pb-create-card" onClick={() => { setError(''); setNotice(''); setView('create'); }}><span><Plus size={28} /></span><b>Create a persona</b></button>{personas.map((persona) => <button className="pb-persona-card" key={persona.id} onClick={() => { setSourcesExpanded(false); setWordsExpanded(false); setSelected(persona); setView('detail'); }}><div className="pb-portrait">{images[persona.id] ? <img src={images[persona.id]} alt={persona.name} /> : <UserRound size={54} />}<div><b>{persona.name}</b><span>{persona.relationship || 'A person worth remembering'}</span></div></div></button>)}</section><footer className="pb-footer">A best guess, grounded in their words. Every answer points to the stories it draws from.</footer></>}
    {view === 'create' && <><button className="pb-back" onClick={() => setView('home')}><ArrowLeft size={15} />All personas</button><PersonaProfileForm onSubmit={(event) => submitPersona(event)} busy={busy} error={error} notice={notice} /></>}
    {view === 'detail' && selected && <><button className="pb-back" onClick={() => { setSourcesExpanded(false); setWordsExpanded(false); setView('home'); setEditing(false); setError(''); setNotice(''); }}><ArrowLeft size={15} />Your personas</button><section className="pb-profile"><div className="pb-detail-photo">{images[selected.id] ? <img src={images[selected.id]} alt={selected.name} /> : <UserRound size={48} />}</div><div className="pb-profile-copy"><div className="pb-eyebrow">Your person, remembered</div><h1>{selected.name}</h1><p><b>{selected.relationship}{selected.relationship ? ' · ' : ''}</b>{selected.description || 'Add an introduction to help set the scene.'}</p><button className="pb-secondary pb-edit-button" onClick={() => setEditing((open) => !open)}>{editing ? <X size={14} /> : <Pencil size={14} />}{editing ? 'Close editor' : 'Edit persona'}</button></div></section>
      {editing && <PersonaProfileForm persona={selected} onSubmit={(event) => submitPersona(event, selected)} busy={busy} error={error} notice={notice} />}
      <section className="pb-upload"><div className="pb-upload-heading"><h2><button className="pb-upload-toggle" type="button" aria-expanded={wordsExpanded} onClick={() => setWordsExpanded((expanded) => !expanded)}><span className="pb-sources-title">Add their words</span><ChevronDown className={wordsExpanded ? 'expanded' : ''} size={17} aria-hidden="true" /></button></h2></div>{wordsExpanded && <div className="pb-upload-content"><div className="pb-upload-head"><p>Paste a story or upload a document to make this persona searchable.</p></div><div className="pb-source-tabs" role="group" aria-label="Choose how to add information"><button type="button" className={sourceMode === 'paste' ? 'active' : ''} aria-pressed={sourceMode === 'paste'} onClick={() => { setSourceMode('paste'); setError(''); }}>Paste a story</button><button type="button" className={sourceMode === 'file' ? 'active' : ''} aria-pressed={sourceMode === 'file'} onClick={() => { setSourceMode('file'); setError(''); }}>Upload documents</button></div>{sourceMode === 'paste' ? <form className="pb-paste-form" onSubmit={addPastedStory}><label>Story title<input value={storyTitle} onChange={(event) => setStoryTitle(event.target.value)} maxLength={120} placeholder="e.g. The summer we moved west" required /></label><label>Story or notes<textarea value={storyText} onChange={(event) => setStoryText(event.target.value)} maxLength={500000} rows={6} placeholder="Paste a story, letter, memory, or other writing here…" required /></label><button className="pb-primary" disabled={busy || !storyTitle.trim() || !storyText.trim()}>{busy ? <LoaderCircle className="pb-spin" size={15} /> : <FilePlus2 size={15} />}Add and index story</button></form> : <form className="pb-file-form" onSubmit={uploadAdditional}><input name="files" type="file" accept=".txt,.md,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document" multiple required /><button className="pb-primary" disabled={busy}>{busy ? <LoaderCircle className="pb-spin" size={15} /> : <FilePlus2 size={15} />}Upload and index</button><small>TXT, Markdown, or Word (.docx), up to 10 MB each. For Google Docs, paste the text or download as a Word document first.</small></form>}{error && !editing && <p className="pb-error">{error}</p>}{notice && !editing && <p className="pb-notice">{notice}</p>}</div>}</section>
      <section className="pb-sources"><div className="pb-sources-heading"><h2><button className="pb-sources-toggle" type="button" aria-expanded={sourcesExpanded} onClick={() => setSourcesExpanded((expanded) => !expanded)}><span className="pb-sources-title">Source library</span><span className="pb-sources-summary">{documents.filter((doc) => doc.status === 'ready').length} indexed documents</span><ChevronDown className={sourcesExpanded ? 'expanded' : ''} size={17} aria-hidden="true" /></button></h2></div>{sourcesExpanded && <div className="pb-sources-content">{documents.length ? documents.map((doc) => <div className="pb-doc-row" key={doc.id}><span><FileText size={15} />{doc.file_name}</span><small>{doc.status === 'ready' ? `${doc.chunk_count} passages · Ready` : doc.status}</small></div>) : <div className="pb-empty">Paste a story or upload a document to start building this person’s archive.</div>}</div>}</section>
      <section className="pb-chat"><div className="pb-chat-heading"><div><h2>Ask a question</h2><p>Answers are AI-generated best guesses grounded in the uploaded writing.</p></div><Sparkles size={18} /></div><div className="pb-messages" ref={messagesContainerRef}>{!messages.length && <div className="pb-chat-empty">{documents.some((doc) => doc.status === 'ready') ? 'Ask about a memory, a favorite, or a point of view.' : 'Add and index a text file before asking questions.'}</div>}{messages.map((message) => <article className={`pb-bubble ${message.role}`} key={message.id}>{message.content}{!!message.sources?.length && <details className="pb-citations"><summary>Sources</summary><div className="pb-citation-list">{message.sources.map((source) => <span key={source.label} title={source.excerpt}>{source.label} · {source.fileName}, passage {source.passage}</span>)}</div></details>}</article>)}{chatBusy && <article className="pb-bubble assistant"><LoaderCircle className="pb-spin" size={14} /> Looking through their writing…</article>}</div>{error && !editing && <p className="pb-error">{error}</p>}<form className="pb-ask" onSubmit={askQuestion}><textarea value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} placeholder="Ask something about this person…" rows={1} maxLength={2000} /><button className="pb-primary" disabled={chatBusy || !question.trim()} aria-busy={chatBusy}><ArrowUp size={16} />Ask</button></form></section><footer className="pb-footer">This persona is an AI-generated interpretation of uploaded material—not the person themselves.</footer></>}
  </main>;
}

function PersonaProfileForm({ persona, onSubmit, busy, error, notice }: { persona?: Persona; onSubmit: (event: FormEvent<HTMLFormElement>) => void; busy: boolean; error: string; notice: string }) {
  return <section className="pb-form-card"><div className="pb-eyebrow">{persona ? 'Update their profile' : 'A new story'}</div><h2>{persona ? 'Edit persona' : 'Create a persona'}</h2><p>Start with the person’s profile. You can add their words now or upload more later.</p><form className="pb-profile-form" onSubmit={onSubmit}><label>Name<input name="name" defaultValue={persona?.name} required maxLength={80} placeholder="e.g. Grandma June" /></label><label>Your relationship<input name="relationship" defaultValue={persona?.relationship ?? ''} maxLength={100} placeholder="e.g. Grandmother" /></label><label className="pb-wide">A short introduction<textarea name="description" defaultValue={persona?.description ?? ''} maxLength={600} placeholder="Who are they? What should someone know before asking a question?" /></label><label className="pb-wide">Portrait (optional)<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>{!persona && <label className="pb-wide">Text files (optional)<input name="files" type="file" accept=".txt,.md,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document" multiple /></label>}{error && <p className="pb-error pb-wide">{error}</p>}{notice && <p className="pb-notice pb-wide">{notice}</p>}<div className="pb-form-actions pb-wide"><span>TXT, Markdown, or Word (.docx) files under 10 MB each.</span><button className="pb-primary" disabled={busy}>{busy ? <LoaderCircle size={15} className="pb-spin" /> : null}{persona ? 'Save changes' : 'Create persona'}</button></div></form></section>;
}
