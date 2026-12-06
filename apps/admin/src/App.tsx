import { useEffect, useState } from 'react';
import {
  LogOut, Plus, LayoutDashboard, Tags, Trash2, Pencil, X
} from 'lucide-react';
import { supabase } from './supabase';

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
};

type LinkRow = {
  id: string;
  title: string;
  target_url: string;
  description: string | null;
  thumbnail_url: string | null;
  category_id: string | null;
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
  const [categories, setCategories] = useState<Category[]>([]);
  const [message, setMessage] = useState('');

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [editingCategory, setEditingCategory] = useState<string | null>(null);

  async function load() {
    if (!supabase) return;

    const [linksResult, categoriesResult] = await Promise.all([
      supabase.from('links')
        .select('id,title,target_url,description,thumbnail_url,category_id,is_published,click_count')
        .order('created_at', { ascending: false }),
      supabase.from('categories')
        .select('id,name,slug,description,is_active')
        .order('created_at', { ascending: true })
    ]);

    if (linksResult.error) setMessage(linksResult.error.message);
    else setRows((linksResult.data || []) as LinkRow[]);

    if (categoriesResult.error) setMessage(categoriesResult.error.message);
    else setCategories((categoriesResult.data || []) as Category[]);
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

    setMessage(error?.message ||
      'Email pemulihan dikirim. Periksa kotak masuk dan folder Spam.');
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

  async function addLink(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;

    const { error } = await supabase.from('links').insert({
      title,
      target_url: url,
      description: description || null,
      thumbnail_url: thumbnail || null,
      category_id: categoryId || null,
      is_published: false
    });

    setMessage(error?.message || 'Tautan berhasil disimpan sebagai draft.');

    if (!error) {
      setTitle('');
      setUrl('');
      setDescription('');
      setThumbnail('');
      setCategoryId('');
      load();
    }
  }

  async function publish(id: string, value: boolean) {
    if (!supabase) return;

    const { error } = await supabase.from('links')
      .update({ is_published: value })
      .eq('id', id);

    setMessage(error?.message || 'Status publikasi diperbarui.');
    load();
  }

  function makeSlug(value: string) {
    return value.toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;

    const values = {
      name: categoryName.trim(),
      slug: makeSlug(categoryName),
      description: categoryDescription.trim() || null,
      updated_at: new Date().toISOString()
    };

    if (!values.name) {
      setMessage('Nama kategori wajib diisi.');
      return;
    }

    const result = editingCategory
      ? await supabase.from('categories')
          .update(values).eq('id', editingCategory)
      : await supabase.from('categories')
          .insert({ ...values, is_active: true });

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    setMessage(editingCategory
      ? 'Kategori berhasil diperbarui.'
      : 'Kategori berhasil ditambahkan.');

    setCategoryName('');
    setCategoryDescription('');
    setEditingCategory(null);
    load();
  }

  function editCategory(category: Category) {
    setEditingCategory(category.id);
    setCategoryName(category.name);
    setCategoryDescription(category.description || '');
  }

  async function toggleCategory(category: Category) {
    if (!supabase) return;

    const { error } = await supabase.from('categories')
      .update({
        is_active: !category.is_active,
        updated_at: new Date().toISOString()
      })
      .eq('id', category.id);

    setMessage(error?.message || 'Status kategori diperbarui.');
    load();
  }

  async function deleteCategory(category: Category) {
    if (!supabase) return;

    if (!window.confirm(
      `Hapus kategori "${category.name}"? Tautan di dalamnya akan menjadi tanpa kategori.`
    )) return;

    const { error: linkError } = await supabase.from('links')
      .update({ category_id: null })
      .eq('category_id', category.id);

    if (linkError) {
      setMessage(linkError.message);
      return;
    }

    const { error } = await supabase.from('categories')
      .delete()
      .eq('id', category.id);

    setMessage(error?.message || 'Kategori berhasil dihapus.');
    load();
  }

  if (recoveryMode) {
    return (
      <main className="login">
        <form onSubmit={updatePassword}>
          <p className="eyebrow">DOKSLIVIRALL CMS</p>
          <h1>Password Baru</h1>
          <p>Masukkan password baru untuk akun admin.</p>
          <input type="password" placeholder="Password baru"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            minLength={8} required />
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
          <input type="email" placeholder="Email"
            value={email} onChange={e => setEmail(e.target.value)}
            required />
          <input type="password" placeholder="Password"
            value={password} onChange={e => setPassword(e.target.value)}
            required />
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
        <p><Tags size={16} /> Manajemen kategori</p>
        <button className="out" onClick={() => supabase?.auth.signOut()}>
          <LogOut size={16} /> Keluar
        </button>
      </aside>

      <section className="content">
        <p className="eyebrow">CONTROL CENTER</p>
        <h1>Dashboard</h1>
        <p>Kelola tautan dan kategori publik DoksliVirall.</p>

        {message && <div className="msg">{message}</div>}

        <form className="add" onSubmit={addLink}>
          <h2><Plus size={18} /> Tambah tautan</h2>

          <input placeholder="Judul konten" value={title}
            onChange={e => setTitle(e.target.value)} required />

          <input type="url" placeholder="https://alamat-tautan.com"
            value={url} onChange={e => setUrl(e.target.value)}
            required />

          <textarea placeholder="Deskripsi konten (opsional)"
            value={description}
            onChange={e => setDescription(e.target.value)} />

          <input type="url" placeholder="URL thumbnail gambar (opsional)"
            value={thumbnail}
            onChange={e => setThumbnail(e.target.value)} />

          <select value={categoryId}
            onChange={e => setCategoryId(e.target.value)}>
            <option value="">Tanpa kategori</option>
            {categories.filter(c => c.is_active).map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <button>Simpan sebagai draft</button>
        </form>

        <section className="category-panel">
          <h2><Tags size={18} /> Manajemen kategori</h2>

          <form className="category-form" onSubmit={saveCategory}>
            <input placeholder="Nama kategori"
              value={categoryName}
              onChange={e => setCategoryName(e.target.value)}
              required />

            <textarea placeholder="Deskripsi kategori (opsional)"
              value={categoryDescription}
              onChange={e => setCategoryDescription(e.target.value)} />

            <button>
              {editingCategory ? 'Simpan perubahan' : 'Tambah kategori'}
            </button>

            {editingCategory && (
              <button type="button" className="cancel"
                onClick={() => {
                  setEditingCategory(null);
                  setCategoryName('');
                  setCategoryDescription('');
                }}>
                <X size={15} /> Batal edit
              </button>
            )}
          </form>

          <div className="category-list">
            {categories.map(category => (
              <article key={category.id}>
                <div>
                  <b>{category.name}</b>
                  <small>/{category.slug} · {category.is_active ? 'Aktif' : 'Nonaktif'}</small>
                </div>
                <div className="actions">
                  <button onClick={() => editCategory(category)}>
                    <Pencil size={15} /> Edit
                  </button>
                  <button onClick={() => toggleCategory(category)}>
                    {category.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                  <button className="delete"
                    onClick={() => deleteCategory(category)}>
                    <Trash2 size={15} /> Hapus
                  </button>
                </div>
              </article>
            ))}
            {categories.length === 0 && <p>Belum ada kategori.</p>}
          </div>
        </section>

        <h2>Daftar konten</h2>
        <div className="items">
          {rows.map(r => {
            const category = categories.find(c => c.id === r.category_id);
            return (
              <article key={r.id}>
                <div>
                  <b>{r.title}</b>
                  <small>
                    {category?.name || 'Tanpa kategori'} · {r.click_count} klik · {r.is_published ? 'Dipublikasikan' : 'Draft'}
                  </small>
                </div>
                <button onClick={() => publish(r.id, !r.is_published)}>
                  {r.is_published ? 'Jadikan draft' : 'Publikasikan'}
                </button>
              </article>
            );
          })}
          {rows.length === 0 && <p>Belum ada konten.</p>}
        </div>
      </section>
    </main>
  );
}
