import { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Plus, Search, Trash2, Wand2, KeyRound, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { collection, getDocs, addDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { useUser } from '@clerk/clerk-react';
import CryptoJS from 'crypto-js';
import { db } from '../firebase.config';
import { Button } from './ui/button';
import CopyButton from './CopyButton';
import ConfirmDialog from './ConfirmDialog';
import Landing from './Landing';

const SECRET = import.meta.env.VITE_PASSWORD_SECRET_KEY || 'Rishi@183';
const EMPTY_FORM = { site: '', username: '', password: '' };

/** Turn what the user typed into a safe http(s) link, or null (blocks javascript: etc). */
const toHref = (site) => {
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(site) ? site : `https://${site}`);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
};

const displayHost = (site) => {
  const href = toHref(site);
  return href ? new URL(href).hostname.replace(/^www\./, '') : site;
};

const generatePassword = (length = 20) => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_=+?';
  const values = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(values, (v) => chars[v % chars.length]).join('');
};

const Manager = () => {
  const { isLoaded, isSignedIn, user } = useUser();

  const [form, setForm] = useState(EMPTY_FORM);
  const [showFormPass, setShowFormPass] = useState(false);
  const [saving, setSaving] = useState(false);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState(() => new Set());
  const [filter, setFilter] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);

  const userId = user?.id;

  const loadEntries = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const q = query(collection(db, 'passwords'), where('userId', '==', userId));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const password = CryptoJS.AES.decrypt(data.password, SECRET).toString(CryptoJS.enc.Utf8);
        return { ...data, password, id: docSnap.id };
      });
      list.sort((a, b) => displayHost(a.site).localeCompare(displayHost(b.site)));
      setEntries(list);
    } catch (err) {
      console.error('Error fetching passwords:', err);
      toast.error('Could not load your passwords. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleGenerate = () => {
    setForm((f) => ({ ...f, password: generatePassword() }));
    setShowFormPass(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const site = form.site.trim();
    const username = form.username.trim();
    const { password } = form;
    if (!site || !username || !password) return; // native `required` already guards this

    setSaving(true);
    try {
      await addDoc(collection(db, 'passwords'), {
        site,
        username,
        password: CryptoJS.AES.encrypt(password, SECRET).toString(),
        userId,
      });
      toast.success(`Saved login for ${displayHost(site)}`);
      setForm(EMPTY_FORM);
      setShowFormPass(false);
      loadEntries();
    } catch (err) {
      console.error('Error saving password:', err);
      toast.error('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = useCallback(async () => {
    const entry = pendingDelete;
    if (!entry) return;
    try {
      await deleteDoc(doc(db, 'passwords', entry.id));
      setEntries((list) => list.filter((p) => p.id !== entry.id));
      toast.success(`Deleted login for ${displayHost(entry.site)}`);
    } catch (err) {
      console.error('Error deleting password:', err);
      toast.error('Could not delete. Please try again.');
    }
  }, [pendingDelete]);

  const closeDialog = useCallback(() => setPendingDelete(null), []);

  const toggleReveal = (id) =>
    setRevealed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const visible = useMemo(() => {
    const term = filter.trim().toLowerCase();
    if (!term) return entries;
    return entries.filter(
      (p) => p.site.toLowerCase().includes(term) || p.username.toLowerCase().includes(term)
    );
  }, [entries, filter]);

  if (!isLoaded) {
    return (
      <main className="grid flex-1 place-items-center text-muted">
        <Loader2 className="animate-spin" aria-hidden="true" />
        <span className="sr-only">Loading…</span>
      </main>
    );
  }

  if (!isSignedIn) return <Landing />;

  return (
    <main className="container flex-1 py-8 sm:py-12">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Welcome back{user?.firstName ? `, ${user.firstName}` : ''}
        </h1>
        <p className="mt-1 text-muted">Add a login below, then copy it whenever you need it.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
        {/* ---------- Add form ---------- */}
        <section className="card p-5 sm:p-6 lg:sticky lg:top-24" aria-labelledby="add-title">
          <h2 id="add-title" className="mb-5 flex items-center gap-2 text-lg font-semibold">
            <Plus size={18} aria-hidden="true" className="text-primary" /> Add a login
          </h2>

          <form onSubmit={handleSubmit} aria-labelledby="add-title" className="space-y-5" autoComplete="off">
            <div>
              <label htmlFor="site" className="field-label">Website</label>
              <input
                id="site"
                name="site"
                className="field-input"
                type="text"
                inputMode="url"
                placeholder="github.com"
                value={form.site}
                onChange={handleChange}
                required
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
              />
            </div>

            <div>
              <label htmlFor="username" className="field-label">Username or email</label>
              <input
                id="username"
                name="username"
                className="field-input"
                type="text"
                value={form.username}
                onChange={handleChange}
                required
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
              />
            </div>

            <div>
              <div className="flex items-end justify-between">
                <label htmlFor="password" className="field-label">Password</label>
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="mb-1.5 inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-primary hover:underline"
                >
                  <Wand2 size={14} aria-hidden="true" /> Generate
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  className="field-input pr-12 font-mono"
                  type={showFormPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="done"
                />
                <button
                  type="button"
                  onClick={() => setShowFormPass((v) => !v)}
                  className="icon-btn absolute inset-y-0 right-1 my-auto"
                  aria-label="Show password"
                  aria-pressed={showFormPass}
                  aria-controls="password"
                >
                  {showFormPass ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Plus aria-hidden="true" />}
              {saving ? 'Saving…' : 'Save login'}
            </Button>
          </form>
        </section>

        {/* ---------- Vault ---------- */}
        <section className="card p-2 sm:p-4" aria-labelledby="vault-title">
          <div className="flex flex-col gap-3 px-3 pb-3 pt-3 sm:flex-row sm:items-center sm:justify-between sm:px-2 sm:pt-1">
            <h2 id="vault-title" className="flex items-center gap-2 text-lg font-semibold">
              Your vault
              <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
                {entries.length}
              </span>
            </h2>
            {entries.length > 0 && (
              <search className="relative sm:w-64">
                <label htmlFor="vault-search" className="sr-only">Search saved logins</label>
                <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  id="vault-search"
                  type="search"
                  className="field-input pl-9"
                  placeholder="Search…"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                />
              </search>
            )}
          </div>

          {loading ? (
            <p className="flex items-center justify-center gap-2 p-10 text-muted">
              <Loader2 size={18} className="animate-spin" aria-hidden="true" /> Loading your vault…
            </p>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary" aria-hidden="true">
                <KeyRound size={22} />
              </span>
              <p className="font-semibold">No logins saved yet</p>
              <p className="max-w-xs text-sm text-muted">Use the form to add your first one. It&apos;s encrypted before it&apos;s saved.</p>
            </div>
          ) : visible.length === 0 ? (
            <p className="p-10 text-center text-muted" role="status">
              No logins match &ldquo;{filter}&rdquo;.
            </p>
          ) : (
            <div className="vault-table-wrap" role="region" aria-labelledby="vault-title" tabIndex={0}>
              <table className="vault-table">
                <caption className="sr-only">Saved logins</caption>
                <thead>
                  <tr>
                    <th scope="col">Website</th>
                    <th scope="col">Username</th>
                    <th scope="col">Password</th>
                    <th scope="col" className="col-actions"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((entry) => {
                    const host = displayHost(entry.site);
                    const href = toHref(entry.site);
                    const isRevealed = revealed.has(entry.id);
                    return (
                      <tr key={entry.id}>
                        <th scope="row" className="font-normal">
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className="grid size-9 shrink-0 place-items-center rounded-md bg-primary-soft text-sm font-bold uppercase text-primary"
                              aria-hidden="true"
                            >
                              {host.charAt(0)}
                            </span>
                            {href ? (
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="truncate font-semibold hover:underline"
                                title={entry.site}
                              >
                                {host}
                              </a>
                            ) : (
                              <span className="truncate font-semibold" title={entry.site}>{host}</span>
                            )}
                          </div>
                        </th>
                        <td data-label="Username">
                          <div className="flex min-w-0 items-center gap-1">
                            <span className="truncate" title={entry.username}>{entry.username}</span>
                            <CopyButton text={entry.username} label={`Copy username for ${host}`} />
                          </div>
                        </td>
                        <td data-label="Password">
                          <div className="flex min-w-0 items-center gap-1">
                            {isRevealed ? (
                              <span className="truncate font-mono text-sm">{entry.password}</span>
                            ) : (
                              <>
                                <span className="truncate tracking-widest text-muted" aria-hidden="true">••••••••</span>
                                <span className="sr-only">Hidden</span>
                              </>
                            )}
                            <button
                              type="button"
                              className="icon-btn shrink-0"
                              onClick={() => toggleReveal(entry.id)}
                              aria-pressed={isRevealed}
                              aria-label={`Show password for ${host}`}
                              title={isRevealed ? 'Hide password' : 'Show password'}
                            >
                              {isRevealed ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                            </button>
                            <CopyButton text={entry.password} label={`Copy password for ${host}`} />
                          </div>
                        </td>
                        <td className="col-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            data-danger=""
                            onClick={() => setPendingDelete(entry)}
                            aria-label={`Delete login for ${host}`}
                            title="Delete"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog entry={pendingDelete} onConfirm={confirmDelete} onClose={closeDialog} />
    </main>
  );
};

export default Manager;
