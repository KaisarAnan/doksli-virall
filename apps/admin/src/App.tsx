import { useEffect, useState } from 'react';
import { LogOut, Plus, LayoutDashboard } from 'lucide-react';
import { supabase } from './supabase';

type LinkRow = {
  id: string;
  title: string;
  target_url: string;
  is_published: boolean;
  click_count: number;
};

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [rows, setRows] = useState<LinkRow[]>([]);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('links')
      .select('id,title,target_url,is_published,click_count')
      .order('created_at', { ascending: false });

    if (error) setMessage(error.message);
    else setRows((data || []) as LinkRow[]);
  }

  useEffect(() => {
    if (!supabase) {
      setMessage('Konfigurasi Supabase belum diisi.');
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setMessage('Silakan buat password baru.');
      }
    });

    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session && !recoveryMode) load();
  }, [session, recoveryMode]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    setMessage(error?.message || '');
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin
    });

    setMessage(
      error?.message ||
      'Email pemulihan dikirim. Periksa kotak masuk dan folder Spam.'
    );
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setRecoveryMode(false);
    setNewPassword('');
    setMessage('Password berhasil diperbarui. Silakan masuk kembali.');
    await supabase.auth.signOut();
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;

    const { error } = await supabase.from('links').insert({
      title,
      target_url: url,
      is_published: false
    });

    setMessage(error?.message || 'Konten tersimpan sebagai draft.');

    if (!error) {
      setTitle('');
      setUrl('');
      load();
    }
  }

  async function publish(id: string, value: boolean) {
    if (!supabase) return;

    const { error } = await supabase
      .from('links')
      .update({ is_published: value })
      .eq('id', id);

    setMessage(error?.message || 'Status diperbarui.');
    load();
  }

  if (recoveryMode) {
    return (
      <main className="login">
        <form onSubmit={updatePassword}>
          <p className="eyebrow">DOKSLIVIRALL CMS</p>
          <h1>Password Baru</h1>
          <p>Masukkan password baru untuk akun admin.</p>
          <input
            type="password"
            placeholder="Password baru"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            minLength={8}
            required
          />
          <button>Simpan Password Baru</button>
          {message && <small>{message}</small>}
        </form>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="login">
        <form onSubmit={login}>
          <p className="eyebrow">DOKSLIVIRALL CMS</p>
          <h1>Admin Login</h1>
          <p>Masuk menggunakan akun admin Supabase.</p>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button>Masuk</button>
          <button type="button" onClick={resetPassword}>
            Lupa Password?
          </button>
          {message && <small>{message}</small>}
        </form>
      </main>
    );
  }

  return (
    <main className="layout">
      <aside>
        <h2>✦ DoksliVirall</h2>
        <p><LayoutDashboard size={16} /> Dashboard</p>
        <button className="out" onClick={() => supabase?.auth.signOut()}>
          <LogOut size={16} /> Keluar
        </button>
      </aside>

      <section className="content">
        <p className="eyebrow">CONTROL CENTER</p>
        <h1>Dashboard</h1>
        <p>Kelola tautan publik DoksliVirall.</p>

        {message && <div className="msg">{message}</div>}

        <form className="add" onSubmit={add}>
          <h2><Plus size={18} /> Tambah tautan</h2>
          <input
            placeholder="Judul konten"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
          <input
            type="url"
            placeholder="https://alamat-tautan.com"
            value={url}
            onChange={e => setUrl(e.target.value)}
            required
          />
          <button>Simpan sebagai draft</button>
        </form>

        <h2>Daftar konten</h2>
        <div className="items">
          {rows.map(r => (
            <article key={r.id}>
              <div>
                <b>{r.title}</b>
                <small>
                  {r.click_count} klik · {r.is_published ? 'Dipublikasikan' : 'Draft'}
                </small>
              </div>
              <button onClick={() => publish(r.id, !r.is_published)}>
                {r.is_published ? 'Jadikan draft' : 'Publikasikan'}
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
