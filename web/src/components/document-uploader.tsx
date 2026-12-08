"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FilePlus2, LoaderCircle, PenLine } from "lucide-react";

type InputMode = "paste" | "file";

export function DocumentUploader({ personaId }: { personaId: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<InputMode>("paste");
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    setBusy(true); setError(""); setMessage("");
    const form = new FormData();
    if (mode === "paste") {
      form.set("sourceType", "paste");
      form.set("title", title);
      form.set("text", story);
    } else {
      const file = inputRef.current?.files?.[0];
      if (!file) { setError("Choose a document first."); setBusy(false); return; }
      form.set("sourceType", "file");
      form.set("file", file);
    }

    try {
      const response = await fetch(`/api/personas/${personaId}/documents`, { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not add this source.");
      setMessage(`${result.fileName} is ready. Indexed ${result.chunkCount} passages.`);
      setTitle(""); setStory("");
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not add this source.");
    } finally { setBusy(false); }
  }

  return <section className="form-card" style={{ padding: 22, marginTop: 20 }}>
    <div>
      <h2 style={{ margin: 0, fontSize: 16 }}>Add their words</h2>
      <p style={{ color: "var(--muted)", fontSize: 11, margin: "6px 0 16px" }}>Add a story by pasting it here or uploading a document. Its text becomes searchable source material.</p>
    </div>
    <div role="group" aria-label="Choose how to add information" style={{ display: "flex", gap: 9, marginBottom: 18 }}>
      <button className={`button ${mode === "paste" ? "primary" : "ghost"}`} type="button" aria-pressed={mode === "paste"} onClick={() => { setMode("paste"); setError(""); }}><PenLine size={14} />Paste a story</button>
      <button className={`button ${mode === "file" ? "primary" : "ghost"}`} type="button" aria-pressed={mode === "file"} onClick={() => { setMode("file"); setError(""); }}><FilePlus2 size={14} />Upload a document</button>
    </div>

    {mode === "paste" ? <div className="form-grid" style={{ marginTop: 0 }}>
      <div className="field full"><label htmlFor="story-title">Story title</label><input id="story-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="e.g. The summer we moved west" /></div>
      <div className="field full"><label htmlFor="story-text">Story or notes</label><textarea id="story-text" value={story} onChange={(event) => setStory(event.target.value)} maxLength={500000} rows={8} placeholder="Paste a story, letter, memory, or other writing here…" /></div>
    </div> : <div className="field">
      <label htmlFor="source-file">Choose a document</label>
      <input ref={inputRef} id="source-file" type="file" accept=".txt,.md,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document" aria-label="Choose a text or Word document" />
      <small>Supported: TXT, Markdown, and Word (.docx), up to 10 MB. Google Docs: paste the text, or download it as a Word document and upload it here.</small>
    </div>}

    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
      <button className="button primary" type="button" onClick={submit} disabled={busy || (mode === "paste" && (!title.trim() || !story.trim()))}>
        {busy ? <LoaderCircle size={14} className="animate-spin" /> : mode === "paste" ? <PenLine size={14} /> : <FilePlus2 size={14} />}
        {busy ? "Indexing…" : mode === "paste" ? "Add story" : "Upload and index"}
      </button>
    </div>
    {message && <p className="success-text" role="status">{message}</p>}{error && <p className="error-text" role="alert">{error}</p>}
  </section>;
}
