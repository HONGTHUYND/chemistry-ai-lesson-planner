declare global { interface Window { chemistryAI?: { apiBase: string } } }
export const API_BASE = window.chemistryAI?.apiBase || 'http://127.0.0.1:4789/api';

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
  if (!res.ok) {
    let msg = await res.text();
    try { msg = JSON.parse(msg).error || msg; } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export async function uploadDocx(file: File, lessonId?: string) {
  const form = new FormData();
  form.append('file', file);
  if (lessonId) form.append('lessonId', lessonId);
  const res = await fetch(`${API_BASE}/files/upload-docx`, { method: 'POST', body: form });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
