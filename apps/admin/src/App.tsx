import { useEffect, useState } from 'react';
import {
  LogOut, Plus, LayoutDashboard, Tags, Trash2, Pencil, X, Upload, Copy, Image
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
  const [editingLink, setEditingLink] = useState<string | null>(null);

  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);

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

  function clearLinkForm() {
    setTitle('');
    setUrl('');
    setDescription('');
    setThumbnail('');
    setCategoryId('');
    setEditingLink(null);
  }

  async function saveLink(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;

    const values = {
      title: title.trim(),
      target_url: url.trim(),
      description: description.trim() || null,
      thumbnail_url: thumbnail.trim() || null,
      category_id: categoryId || null,
      updated_at: new Date().toISOString()
    };

    const result = editingLink
      ? await supabase.from('links').update(values).eq('id', editingLink)
      : await supabase.from('links').insert({
          ...values,
          is_published: false
        });

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    setMessage(editingLink
      ? 'Konten berhasil diperbarui.'
      : 'Tautan berhasil disimpan sebagai draft.');

    clearLinkForm();
    await load();
  }

  function editLink(item: LinkRow) {
    setEditingLink(item.id);
    setTitle(item.title);
    setUrl(item.target_url);
    setDescription(item.description || '');
    setThumbnail(item.thumbnail_url || '');
    setCategoryId(item.category_id || '');
    setMessage(`Sedang mengedit: ${item.title}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function deleteLink(item: LinkRow) {
    if (!supabase) return;

    if (!window.confirm(`Hapus konten "${item.title}" secara permanen?`)) {
      return;
    }

    const { error } = await supabase.from('links')
      .delete()
      .eq('id', item.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (editingLink === item.id) clearLinkForm();

    setMessage('Konten berhasil dihapus.');
    await load();
  }

  async function publish(id: string, value: boolean) {
    if (!supabase) return;

    const { error } = await supabase.from('links')
      .update({
        is_published: value,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    setMessage(error?.message || 'Status publikasi diperbarui.');
    if (!error) await load();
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
    await load();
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
    if (!error) await load();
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
    if (!error) await load();
  }

  function chooseImage(file?: File) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage('Format foto harus JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage('Ukuran foto maksimal 5 MB.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setUploadedImageUrl('');
    setMessage('Foto siap diunggah.');
  }

  async function uploadImage() {
    if (!supabase || !imageFile) return;
    setUploading(true);
    setMessage('Sedang mengunggah foto...');

    const extension = imageFile.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = Date.now() + '-' + Math.random().toString(36).slice(2) + '.' + extension;

    const { error } = await supabase.storage
      .from('doksli-images')
      .upload(path, imageFile, {
        cacheControl: '3600',
        upsert: false,
        contentType: imageFile.type
      });

    if (error) {
      setMessage('Upload gagal: ' + error.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage
      .from('doksli-images')
      .getPublicUrl(path);

    setUploadedImageUrl(data.publicUrl);
    setThumbnail(data.publicUrl);
    setMessage('Foto berhasil diunggah. URL juga dimasukkan ke kolom thumbnail.');
    setUploading(false);
  }

  async function copyImageUrl() {
    if (!uploadedImageUrl) return;
    try {
      await navigator.clipboard.writeText(uploadedImageUrl);
      setMessage('URL foto berhasil disalin.');
    } catch {
      setMessage('Gagal menyalin otomatis. Silakan salin URL dari kolom.');
    }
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
        <button className="nav-button" onClick={() => document.getElementById('photo-uploader')?.scrollIntoView({ behavior: 'smooth' })}>
          <Image size={16} /> Foto to URL
        </button>
        <button className="out" onClick={() => supabase?.auth.signOut()}>
          <LogOut size={16} /> Keluar
        </button>
      </aside>

      <section className="content">
        <p className="eyebrow">CONTROL CENTER</p>
        <h1>Dashboard</h1>
        <p>Kelola tautan dan kategori publik DoksliVirall.</p>

        {message && <div className="msg">{message}</div>}

        <section className="photo-panel" id="photo-uploader">
          <h2><Image size={19} /> Foto to URL</h2>
          <p>Pilih foto dari galeri HP, lalu unggah untuk mendapatkan URL publik.</p>

          <label className="file-picker">
            <Upload size={18} /> Pilih foto
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={e => chooseImage(e.target.files?.[0])}
            />
          </label>

          {previewUrl && (
            <div className="photo-preview">
              <img src={previewUrl} alt="Preview foto yang akan diunggah" />
              <small>{imageFile?.name}</small>
            </div>
          )}

          <button type="button" onClick={uploadImage}
            disabled={!imageFile || uploading}>
            <Upload size={16} /> {uploading ? 'Mengunggah...' : 'Upload dan buat URL'}
          </button>

          {uploadedImageUrl && (
            <div className="url-result">
              <label>URL foto publik</label>
              <input readOnly value={uploadedImageUrl} />
              <button type="button" onClick={copyImageUrl}>
                <Copy size={15} /> Salin URL
              </button>
            </div>
          )}
        </section>

        <form className="add" onSubmit={saveLink}>
          <h2>
            {editingLink ? <Pencil size={18} /> : <Plus size={18} />}
            {editingLink ? 'Edit konten' : 'Tambah tautan'}
          </h2>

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

          <button>
            {editingLink ? 'Simpan perubahan' : 'Simpan sebagai draft'}
          </button>

          {editingLink && (
            <button type="button" className="cancel" onClick={clearLinkForm}>
              <X size={15} /> Batal edit
            </button>
          )}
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
                <div className="item-info">
                  <b>{r.title}</b>
                  <small>
                    {category?.name || 'Tanpa kategori'} · {r.click_count} klik · {r.is_published ? 'Dipublikasikan' : 'Draft'}
                  </small>
                  {r.thumbnail_url && (
                    <small className="item-url">Foto: {r.thumbnail_url}</small>
                  )}
                </div>
                <div className="actions">
                  <button onClick={() => editLink(r)}>
                    <Pencil size={15} /> Edit
                  </button>
                  <button onClick={() => publish(r.id, !r.is_published)}>
                    {r.is_published ? 'Jadikan draft' : 'Publikasikan'}
                  </button>
                  <button className="delete" onClick={() => deleteLink(r)}>
                    <Trash2 size={15} /> Hapus
                  </button>
                </div>
              </article>
            );
          })}
          {rows.length === 0 && <p>Belum ada konten.</p>}
        </div>
      </section>
    </main>
  );
}
