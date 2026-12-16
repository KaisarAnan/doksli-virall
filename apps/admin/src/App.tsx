import { useEffect, useState } from 'react';
import {
  LogOut, Plus, LayoutDashboard, Tags, Trash2, Pencil, X,
  Upload, Copy, Image, Menu, FileText, Home, ExternalLink,
  CheckCircle2, Clock3, Eye, Settings, Users
} from 'lucide-react';
import { supabase } from './supabase';

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
};

type VisitorRow = {
  visitor_id: string;
  nickname: string;
  created_at: string;
  last_seen_at: string;
  visit_count: number;
  tutorial_completed: boolean;
  country_code: string | null;
};

function countryFlag(code?: string | null) {
  if (!code || !/^[A-Z]{2}$/i.test(code)) return "🌐";
  return String.fromCodePoint(...code.toUpperCase().split("").map(char => 127397 + char.charCodeAt(0)));
}

type LinkRow = {
  id: string;
  title: string;
  target_url: string;
  description: string | null;
  thumbnail_url: string | null;
  category_id: string | null;
  is_published: boolean;
  click_count: number;
  public_view_count: number;
  internal_view_count: number;
};

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'konten', label: 'Kelola Konten', icon: FileText },
  { id: 'kategori', label: 'Kategori', icon: Tags },
  { id: 'foto-url', label: 'Foto to URL', icon: Image },
  { id: 'pengaturan', label: 'Pengaturan Website', icon: Settings },
  { id: 'pengunjung', label: 'Pengunjung', icon: Users }
];

export default function App() {
  const [language, setLanguage] = useState<'fil' | 'id' | 'en'>(() => {
    const v = localStorage.getItem('vt-language');
    return v === 'id' || v === 'en' ? v : 'fil';
  });
  useEffect(() => localStorage.setItem('vt-language', language), [language]);
  const words = {
    fil: ['Admin Login', 'Mag-sign in gamit ang administrator account.', 'Email address', 'Password', 'Mag-sign in', 'Nakalimutan ang password?', 'Wika'],
    id: ['Login Admin', 'Masuk menggunakan akun administrator.', 'Alamat email', 'Kata sandi', 'Masuk', 'Lupa kata sandi?', 'Bahasa'],
    en: ['Admin Login', 'Sign in using your administrator account.', 'Email address', 'Password', 'Sign in', 'Forgot password?', 'Language']
  }[language];

  const navLabels = {
    fil: { dashboard: 'Dashboard', konten: 'Pamahalaan ang Nilalaman', kategori: 'Mga Kategorya', 'foto-url': 'Larawan to URL', pengaturan: 'Mga Setting ng Website', pengunjung: 'Mga Bisita' },
    id: { dashboard: 'Dashboard', konten: 'Kelola Konten', kategori: 'Kategori', 'foto-url': 'Foto ke URL', pengaturan: 'Pengaturan Website', pengunjung: 'Pengunjung' },
    en: { dashboard: 'Dashboard', konten: 'Manage Content', kategori: 'Categories', 'foto-url': 'Image to URL', pengaturan: 'Website Settings', pengunjung: 'Visitors' }
  }[language];
  const adminUi = {
    fil: { menu: 'PANGUNAHING MENU', website: 'Tingnan ang Website', logout: 'Mag-logout', openMenu: 'Buksan ang menu' },
    id: { menu: 'MENU UTAMA', website: 'Lihat Website', logout: 'Keluar', openMenu: 'Buka menu' },
    en: { menu: 'MAIN MENU', website: 'View Website', logout: 'Log out', openMenu: 'Open menu' }
  }[language];
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(false);

  const [page, setPage] = useState(
    () => window.location.hash.replace('#', '') || 'dashboard'
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [rows, setRows] = useState<LinkRow[]>([]);
  const [visitors, setVisitors] = useState<VisitorRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [message, setMessage] = useState('');

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [publicViewCount, setPublicViewCount] = useState('0');
  const [editingLink, setEditingLink] = useState<string | null>(null);

  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [editingCategory, setEditingCategory] = useState<string | null>(null);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');

  const [featuredStories, setFeaturedStories] = useState<string[]>([]);
  const [editorsPicks, setEditorsPicks] = useState<string[]>([]);
  const [announcementEnabled, setAnnouncementEnabled] = useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementMessage, setAnnouncementMessage] = useState('');
  const [announcementType, setAnnouncementType] = useState('info');
  const [popularTagsText, setPopularTagsText] = useState('');
  const [uploading, setUploading] = useState(false);

  function navigate(nextPage: string) {
    setPage(nextPage);
    window.location.hash = nextPage;
    setSidebarOpen(false);
    setMessage('');
  }

  useEffect(() => {
    function handleHashChange() {
      const next = window.location.hash.replace('#', '') || 'dashboard';
      setPage(navItems.some(item => item.id === next) ? next : 'dashboard');
      setSidebarOpen(false);
    }

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  async function load() {
    if (!supabase) return;

    const [linksResult, categoriesResult, viewsResult, settingsResult] = await Promise.all([
      supabase.from('links')
        .select('id,title,target_url,description,thumbnail_url,category_id,is_published,click_count,public_view_count')
        .order('created_at', { ascending: false }),
      supabase.from('categories')
        .select('id,name,slug,description,is_active')
        .order('created_at', { ascending: true }),
      supabase.from('link_internal_views').select('link_id,view_count'),
      supabase.from('site_settings')
        .select('setting_key,setting_value')
        .eq('is_public', true)
    ]);

    const { data: visitorsData, error: visitorsError } = await supabase
      .from("visitors")
      .select("visitor_id,nickname,created_at,last_seen_at,visit_count,tutorial_completed,country_code")
      .order('created_at', { ascending: false });

    if (visitorsError) setMessage('Gagal memuat pengunjung: ' + visitorsError.message);
    else setVisitors((visitorsData || []) as VisitorRow[]);

    if (linksResult.error) setMessage(linksResult.error.message);
    else {
      const internalViews = new Map(
        (viewsResult.data || []).map(item => [item.link_id, Number(item.view_count || 0)])
      );
      setRows((linksResult.data || []).map(item => ({
        ...item,
        public_view_count: Number(item.public_view_count || 0),
        internal_view_count: internalViews.get(item.id) || 0
      })) as LinkRow[]);
    }
    if (viewsResult.error) setMessage('Gagal mengambil view internal: ' + viewsResult.error.message);

    if (categoriesResult.error) setMessage(categoriesResult.error.message);
    else setCategories((categoriesResult.data || []) as Category[]);

    if (settingsResult.error) {
      setMessage('Gagal memuat pengaturan: ' + settingsResult.error.message);
    } else {
      const settings = new Map(
        (settingsResult.data || []).map(item => [
          item.setting_key,
          item.setting_value
        ])
      );

      const featured = settings.get('featured_stories');
      const editors = settings.get('editors_picks');
      const announcement = settings.get('announcement') as {
        enabled?: boolean;
        title?: string;
        message?: string;
        type?: string;
      } | undefined;
      const tags = settings.get('popular_tags');

      setFeaturedStories(Array.isArray(featured) ? featured : []);
      setEditorsPicks(Array.isArray(editors) ? editors : []);
      setAnnouncementEnabled(Boolean(announcement?.enabled));
      setAnnouncementTitle(announcement?.title || '');
      setAnnouncementMessage(announcement?.message || '');
      setAnnouncementType(announcement?.type || 'info');
      setPopularTagsText(Array.isArray(tags) ? tags.join('\n') : '');
    }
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


  async function saveSiteSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;

    const now = new Date().toISOString();
    const settings = [
      {
        setting_key: 'featured_stories',
        setting_value: featuredStories,
        is_public: true,
        updated_at: now
      },
      {
        setting_key: 'editors_picks',
        setting_value: editorsPicks,
        is_public: true,
        updated_at: now
      },
      {
        setting_key: 'announcement',
        setting_value: {
          enabled: announcementEnabled,
          title: announcementTitle.trim(),
          message: announcementMessage.trim(),
          type: announcementType
        },
        is_public: true,
        updated_at: now
      },
      {
        setting_key: 'popular_tags',
        setting_value: popularTagsText
          .split(/[,\\n]/)
          .map(tag => tag.trim())
          .filter(Boolean),
        is_public: true,
        updated_at: now
      }
    ];

    const { error } = await supabase
      .from('site_settings')
      .upsert(settings, { onConflict: 'setting_key' });

    setMessage(error
      ? 'Gagal menyimpan pengaturan: ' + error.message
      : 'Pengaturan website berhasil disimpan.'
    );
  }

  function clearLinkForm() {
    setTitle('');
    setUrl('');
    setDescription('');
    setThumbnail('');
    setCategoryId('');
    setPublicViewCount('0');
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
      public_view_count: Math.max(0, Math.floor(Number(publicViewCount) || 0)),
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
    setPublicViewCount(String(item.public_view_count || 0));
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
    setMessage('Sedang memproses foto 1:1...');

    try {
      const bitmap = await createImageBitmap(imageFile);
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 800;

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Gagal memproses foto.');

      ctx.fillStyle = '#181C23';
      ctx.fillRect(0, 0, 800, 800);

      const coverScale = Math.max(800 / bitmap.width, 800 / bitmap.height) * 1.15;
      const bgWidth = bitmap.width * coverScale;
      const bgHeight = bitmap.height * coverScale;

      ctx.save();
      ctx.filter = 'blur(28px)';
      ctx.drawImage(bitmap, (800 - bgWidth) / 2, (800 - bgHeight) / 2, bgWidth, bgHeight);
      ctx.restore();

      const fitScale = Math.min(800 / bitmap.width, 800 / bitmap.height);
      const width = bitmap.width * fitScale;
      const height = bitmap.height * fitScale;

      ctx.drawImage(bitmap, (800 - width) / 2, (800 - height) / 2, width, height);
      bitmap.close();

      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => result ? resolve(result) : reject(new Error('Gagal membuat foto.')), 'image/jpeg', 0.92);
      });

      const processedFile = new File([blob as Blob], 'thumbnail-' + Date.now() + '.jpg', {
        type: 'image/jpeg'
      });

      const path = Date.now() + '-' + Math.random().toString(36).slice(2) + '.jpg';

      const { error } = await supabase.storage
        .from('doksli-images')
        .upload(path, processedFile, {
          cacheControl: '3600',
          upsert: false,
          contentType: 'image/jpeg'
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from('doksli-images')
        .getPublicUrl(path);

      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setImageFile(processedFile);
      setPreviewUrl(URL.createObjectURL(processedFile));
      setUploadedImageUrl(data.publicUrl);
      setThumbnail(data.publicUrl);
      setMessage('Foto berhasil diunggah dalam format 1:1 tanpa terpotong.');
    } catch (error) {
      setMessage('Upload gagal: ' + (error instanceof Error ? error.message : 'Terjadi kesalahan.'));
    }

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

  const publishedCount = rows.filter(row => row.is_published).length;
  const draftCount = rows.length - publishedCount;
  const activeCategoryCount = categories.filter(item => item.is_active).length;
  const totalClicks = rows.reduce((total, row) => total + (row.click_count || 0), 0);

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
          <div className="login-top">
            <p className="eyebrow">DOKSLIVIRALL CMS</p>
            <label className="login-language">{words[6]}
              <select value={language} onChange={e => setLanguage(e.target.value as 'fil' | 'id' | 'en')}>
                <option value="fil">Filipino</option>
                <option value="id">Indonesia</option>
                <option value="en">English</option>
              </select>
            </label>
          </div>
          <h1>{words[0]}</h1>
          <p>{words[1]}</p>
          <input
            type="email"
            placeholder={words[2]}
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder={words[3]}
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button>{words[4]}</button>
          <button type="button" className="login-secondary" onClick={resetPassword}>
            {words[5]}
          </button>
          {message && <small>{message}</small>}
        </form>
      </main>
    );
  }

  const currentPage = navItems.find(item => item.id === page) || navItems[0];

  return (
    <main className="admin-shell">
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Tutup menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">D</div>
          <div>
            <h2>DoksliVirall</h2>
            <small>ADMIN PANEL</small>
          </div>
          <button
            className="sidebar-close"
            aria-label="Tutup menu"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <p className="nav-caption">{adminUi.menu}</p>
        <nav className="side-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-button ${page === item.id ? 'active' : ''}`}
                onClick={() => navigate(item.id)}
              >
                <Icon size={18} />
                <span>{navLabels[item.id as keyof typeof navLabels]}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <a href="https://doksli-virall-xi.vercel.app" target="_blank" rel="noreferrer">
            <Home size={17} /> {adminUi.website} <ExternalLink size={14} />
          </a>
          <button className="logout-button" onClick={() => supabase?.auth.signOut()}>
            <LogOut size={17} /> {adminUi.logout}
          </button>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            aria-label={adminUi.openMenu}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>
          <div>
            <span className="topbar-label">DOKSLIVIRALL / ADMIN</span>
            <h2>{currentPage.label}</h2>
          </div>
          <div className="admin-status">
            <span className="status-dot" /> Admin aktif
          </div>
        </header>

        <section className="content">
          {message && (
            <div className="msg">
              <span>{message}</span>
              <button aria-label="Tutup pesan" onClick={() => setMessage('')}>
                <X size={16} />
              </button>
            </div>
          )}

          {page === 'dashboard' && (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">CONTROL CENTER</p>
                  <h1>Dashboard</h1>
                  <p>Ringkasan aktivitas website DoksliVirall.</p>
                </div>
                <button className="primary-button" onClick={() => navigate('konten')}>
                  <Plus size={17} /> Tambah Konten
                </button>
              </div>

              <div className="stats-grid">
                <article className="stat-card">
                  <span className="stat-icon"><FileText size={19} /></span>
                  <p>Total Konten</p>
                  <strong>{rows.length}</strong>
                  <small>Semua konten tersimpan</small>
                </article>
                <article className="stat-card">
                  <span className="stat-icon"><CheckCircle2 size={19} /></span>
                  <p>Dipublikasikan</p>
                  <strong>{publishedCount}</strong>
                  <small>Konten tampil di publik</small>
                </article>
                <article className="stat-card">
                  <span className="stat-icon"><Clock3 size={19} /></span>
                  <p>Draft</p>
                  <strong>{draftCount}</strong>
                  <small>Belum dipublikasikan</small>
                </article>
                <article className="stat-card">
                  <span className="stat-icon"><Tags size={19} /></span>
                  <p>Kategori Aktif</p>
                  <strong>{activeCategoryCount}</strong>
                  <small>{categories.length} kategori terdaftar</small>
                </article>
              </div>

              <section className="panel dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Konten Terbaru</h2>
                    <p>Daftar konten yang terakhir ditambahkan.</p>
                  </div>
                  <button className="text-button" onClick={() => navigate('konten')}>
                    Lihat semua
                  </button>
                </div>
                <div className="recent-list">
                  {rows.slice(0, 5).map(row => (
                    <article key={row.id}>
                      <div className="recent-icon"><FileText size={17} /></div>
                      <div className="recent-info">
                        <b>{row.title}</b>
                        <small>{row.is_published ? 'Dipublikasikan' : 'Draft'}</small>
                      </div>
                      <span className={`publish-badge ${row.is_published ? 'published' : ''}`}>
                        {row.is_published ? 'Published' : 'Draft'}
                      </span>
                    </article>
                  ))}
                  {rows.length === 0 && <p className="empty-state">Belum ada konten.</p>}
                </div>
              </section>

              <section className="panel clicks-panel">
                <div>
                  <h2>Total Klik Konten</h2>
                  <p>Akumulasi jumlah klik pada semua konten.</p>
                </div>
                <strong>{totalClicks.toLocaleString('id-ID')}</strong>
              </section>
            </>
          )}

          {page === 'konten' && (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">CONTENT MANAGEMENT</p>
                  <h1>Kelola Konten</h1>
                  <p>Tambah, edit, dan atur publikasi tautan.</p>
                </div>
              </div>

              <form className="panel form-panel" onSubmit={saveLink}>
                <div className="panel-heading">
                  <div>
                    <h2>{editingLink ? 'Edit Konten' : 'Tambah Konten Baru'}</h2>
                    <p>{editingLink ? 'Perbarui informasi konten.' : 'Konten baru akan disimpan sebagai draft.'}</p>
                  </div>
                  {editingLink && <span className="editing-label">MODE EDIT</span>}
                </div>

                <label>Judul Konten</label>
                <input placeholder="Masukkan judul konten" value={title}
                  onChange={e => setTitle(e.target.value)} required />

                <label>URL Tujuan</label>
                <input type="url" placeholder="https://alamat-tautan.com"
                  value={url} onChange={e => setUrl(e.target.value)} required />

                <label>Deskripsi</label>
                <textarea placeholder="Deskripsi konten (opsional)"
                  value={description} onChange={e => setDescription(e.target.value)} />

                <label>URL Thumbnail</label>
                <input type="url" placeholder="https://alamat-gambar.com/foto.jpg"
                  value={thumbnail} onChange={e => setThumbnail(e.target.value)} />

                <label>Jumlah View Publik</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Contoh: 1000"
                  value={publicViewCount}
                  onChange={e => setPublicViewCount(e.target.value)}
                />

                <label>Kategori</label>
                <select value={categoryId} onChange={e => setCategoryId(e.target.value)}>
                  <option value="">Tanpa kategori</option>
                  {categories.filter(c => c.is_active).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>

                <div className="form-actions">
                  <button className="primary-button">
                    {editingLink ? 'Simpan Perubahan' : 'Simpan sebagai Draft'}
                  </button>
                  {editingLink && (
                    <button type="button" className="secondary-button" onClick={clearLinkForm}>
                      <X size={16} /> Batal Edit
                    </button>
                  )}
                </div>
              </form>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Daftar Konten</h2>
                    <p>{rows.length} konten tersimpan.</p>
                  </div>
                </div>
                <div className="content-list">
                  {rows.map(row => {
                    const category = categories.find(c => c.id === row.category_id);
                    return (
                      <article key={row.id} className="content-item">
                        <div className="content-item-info">
                          <b>{row.title}</b>
                          <small>{category?.name || 'Tanpa kategori'}</small>
                          <div className="content-view-stats">
                            <span><Eye size={14} /> Internal: {row.internal_view_count.toLocaleString('id-ID')}</span>
                            <span><Eye size={14} /> Publik: {row.public_view_count.toLocaleString('id-ID')}</span>
                            <span>Klik: {row.click_count.toLocaleString('id-ID')}</span>
                          </div>
                          <span className={`publish-badge ${row.is_published ? 'published' : ''}`}>
                            {row.is_published ? 'Dipublikasikan' : 'Draft'}
                          </span>
                        </div>
                        <div className="actions">
                          <button onClick={() => editLink(row)}><Pencil size={15} /> Edit</button>
                          <button onClick={() => publish(row.id, !row.is_published)}>
                            {row.is_published ? 'Jadikan Draft' : 'Publikasikan'}
                          </button>
                          <button className="delete" onClick={() => deleteLink(row)}>
                            <Trash2 size={15} /> Hapus
                          </button>
                        </div>
                      </article>
                    );
                  })}
                  {rows.length === 0 && <p className="empty-state">Belum ada konten.</p>}
                </div>
              </section>
            </>
          )}

          {page === 'kategori' && (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">CATEGORY MANAGEMENT</p>
                  <h1>Manajemen Kategori</h1>
                  <p>Atur kategori yang tersedia di website publik.</p>
                </div>
              </div>

              <form className="panel form-panel" onSubmit={saveCategory}>
                <div className="panel-heading">
                  <div>
                    <h2>{editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
                    <p>Buat kategori untuk mengelompokkan konten.</p>
                  </div>
                </div>
                <label>Nama Kategori</label>
                <input placeholder="Contoh: COSPLAY" value={categoryName}
                  onChange={e => setCategoryName(e.target.value)} required />
                <label>Deskripsi</label>
                <textarea placeholder="Deskripsi kategori (opsional)"
                  value={categoryDescription}
                  onChange={e => setCategoryDescription(e.target.value)} />
                <div className="form-actions">
                  <button className="primary-button">
                    {editingCategory ? 'Simpan Perubahan' : 'Tambah Kategori'}
                  </button>
                  {editingCategory && (
                    <button type="button" className="secondary-button" onClick={() => {
                      setEditingCategory(null);
                      setCategoryName('');
                      setCategoryDescription('');
                    }}>
                      <X size={16} /> Batal Edit
                    </button>
                  )}
                </div>
              </form>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Daftar Kategori</h2>
                    <p>{categories.length} kategori terdaftar.</p>
                  </div>
                </div>
                <div className="content-list">
                  {categories.map(category => (
                    <article key={category.id} className="content-item">
                      <div className="content-item-info">
                        <b>{category.name}</b>
                        <small>/{category.slug}</small>
                        <span className={`publish-badge ${category.is_active ? 'published' : ''}`}>
                          {category.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>
                      <div className="actions">
                        <button onClick={() => editCategory(category)}>
                          <Pencil size={15} /> Edit
                        </button>
                        <button onClick={() => toggleCategory(category)}>
                          {category.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                        <button className="delete" onClick={() => deleteCategory(category)}>
                          <Trash2 size={15} /> Hapus
                        </button>
                      </div>
                    </article>
                  ))}
                  {categories.length === 0 && <p className="empty-state">Belum ada kategori.</p>}
                </div>
              </section>
            </>
          )}

          {page === 'foto-url' && (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">IMAGE HOSTING</p>
                  <h1>Foto to URL</h1>
                  <p>Unggah foto dan dapatkan URL publik untuk thumbnail.</p>
                </div>
              </div>

              <section className="panel photo-panel">
                <div className="panel-heading">
                  <div>
                    <h2><Image size={19} /> Upload Gambar</h2>
                    <p>Format JPG, PNG, atau WebP. Maksimal 5 MB.</p>
                  </div>
                </div>

                <label className="file-picker">
                  <Upload size={18} /> Pilih Foto dari Galeri
                  <input type="file" accept="image/jpeg,image/png,image/webp"
                    onChange={e => chooseImage(e.target.files?.[0])} />
                </label>

                {previewUrl && (
                  <div className="photo-preview">
                    <img src={previewUrl} alt="Preview foto yang akan diunggah" />
                    <small>{imageFile?.name}</small>
                  </div>
                )}

                <button className="primary-button upload-button" type="button"
                  onClick={uploadImage} disabled={!imageFile || uploading}>
                  <Upload size={16} />
                  {uploading ? 'Mengunggah...' : 'Upload dan Buat URL'}
                </button>

                {uploadedImageUrl && (
                  <div className="url-result">
                    <label>URL Foto Publik</label>
                    <input readOnly value={uploadedImageUrl} />
                    <button className="secondary-button" type="button" onClick={copyImageUrl}>
                      <Copy size={15} /> Salin URL
                    </button>
                  </div>
                )}
              </section>

              <section className="panel tip-panel">
                <h2>Petunjuk</h2>
                <p>Setelah URL berhasil dibuat, salin URL tersebut dan tempelkan pada kolom URL Thumbnail saat menambahkan konten.</p>
              </section>
            </>
          )}


          {page === 'pengunjung' && (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">COMMUNITY</p>
                  <h1>Pengunjung</h1>
                  <p>Daftar profil dan aktivitas pengunjung ViralTambayan.</p>
                </div>
                <button className="primary-button" onClick={() => void load()}>
                  <Clock3 size={17} /> Perbarui Data
                </button>
              </div>

              <div className="stats-grid">
                <article className="stat-card">
                  <span className="stat-icon"><Users size={19} /></span>
                  <p>Total Pengunjung</p>
                  <strong>{visitors.length}</strong>
                  <small>Profil terdaftar</small>
                </article>
                <article className="stat-card">
                  <span className="stat-icon"><CheckCircle2 size={19} /></span>
                  <p>Tutorial Selesai</p>
                  <strong>{visitors.filter(v => v.tutorial_completed).length}</strong>
                  <small>Pengunjung menyelesaikan panduan</small>
                </article>
              </div>

              <div className="table-wrap">
                <table className="data-table visitor-table">
                  <thead>
                    <tr>
                      <th>Nickname / Visitor ID</th>
                      <th>Negara</th>
                      <th>Bergabung</th>
                      <th>Terakhir Aktif</th>
                      <th>Kunjungan</th>
                      <th>Tutorial</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visitors.map(visitor => (
                      <tr key={visitor.visitor_id}>
                        <td>
                          <strong>{visitor.nickname}</strong>
                          <small style={{ display: 'block', opacity: .65, marginTop: 5 }}>
                            {visitor.visitor_id}
                          </small>
                        </td>
                        <td><span className="country-badge">{countryFlag(visitor.country_code)} {visitor.country_code || "Tidak diketahui"}</span></td>
                        <td>{visitor.created_at ? new Date(visitor.created_at).toLocaleDateString('id-ID') : '-'}</td>
                        <td>{visitor.last_seen_at ? new Date(visitor.last_seen_at).toLocaleString('id-ID') : '-'}</td>
                        <td>{visitor.visit_count ?? 0}</td>
                        <td>{visitor.tutorial_completed ? 'Selesai' : 'Belum selesai'}</td>
                      </tr>
                    ))}
                    {!visitors.length && (
                      <tr><td colSpan={6}>Belum ada data pengunjung atau akses database belum tersedia.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {page === 'pengaturan' && (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">WEBSITE CONFIGURATION</p>
                  <h1>Pengaturan Website</h1>
                  <p>Atur konten unggulan dan informasi yang tampil di ViralTambayan.</p>
                </div>
              </div>

              <form className="panel form-panel" onSubmit={saveSiteSettings}>
                <div className="panel-heading">
                  <div>
                    <h2>Featured Stories</h2>
                    <p>Pilih konten yang akan ditampilkan sebagai cerita unggulan.</p>
                  </div>
                </div>

                <div className="settings-choice-list">
                  {rows.filter(item => item.is_published).map(item => (
                    <label className="settings-choice" key={'featured-' + item.id}>
                      <input
                        type="checkbox"
                        checked={featuredStories.includes(item.id)}
                        onChange={e => setFeaturedStories(current =>
                          e.target.checked
                            ? [...current, item.id]
                            : current.filter(id => id !== item.id)
                        )}
                      />
                      <span>{item.title}</span>
                    </label>
                  ))}
                  {rows.filter(item => item.is_published).length === 0 && (
                    <p className="empty-state">Belum ada konten yang dipublikasikan.</p>
                  )}
                </div>

                <div className="settings-divider"></div>

                <div className="panel-heading">
                  <div>
                    <h2>Editor's Picks</h2>
                    <p>Pilih konten pilihan editor. Pilihan ini terpisah dari Featured Stories.</p>
                  </div>
                </div>

                <div className="settings-choice-list">
                  {rows.filter(item => item.is_published).map(item => (
                    <label className="settings-choice" key={'editor-' + item.id}>
                      <input
                        type="checkbox"
                        checked={editorsPicks.includes(item.id)}
                        onChange={e => setEditorsPicks(current =>
                          e.target.checked
                            ? [...current, item.id]
                            : current.filter(id => id !== item.id)
                        )}
                      />
                      <span>{item.title}</span>
                    </label>
                  ))}
                </div>

                <div className="settings-divider"></div>

                <div className="panel-heading">
                  <div>
                    <h2>Announcement</h2>
                    <p>Atur pengumuman yang tampil di website publik.</p>
                  </div>
                </div>

                <label className="settings-choice">
                  <input
                    type="checkbox"
                    checked={announcementEnabled}
                    onChange={e => setAnnouncementEnabled(e.target.checked)}
                  />
                  <span>Tampilkan pengumuman</span>
                </label>

                <label>Judul Pengumuman</label>
                <input
                  value={announcementTitle}
                  onChange={e => setAnnouncementTitle(e.target.value)}
                  placeholder="Masukkan judul pengumuman"
                />

                <label>Isi Pengumuman</label>
                <textarea
                  value={announcementMessage}
                  onChange={e => setAnnouncementMessage(e.target.value)}
                  placeholder="Masukkan isi pengumuman"
                />

                <label>Jenis Pengumuman</label>
                <select
                  value={announcementType}
                  onChange={e => setAnnouncementType(e.target.value)}
                >
                  <option value="info">Informasi</option>
                  <option value="success">Sukses</option>
                  <option value="warning">Peringatan</option>
                  <option value="danger">Penting</option>
                </select>

                <div className="settings-divider"></div>

                <div className="panel-heading">
                  <div>
                    <h2>Popular Tags</h2>
                    <p>Masukkan satu tag per baris. Tag juga boleh dipisahkan dengan koma.</p>
                  </div>
                </div>

                <label>Daftar Tag Populer</label>
                <textarea
                  value={popularTagsText}
                  onChange={e => setPopularTagsText(e.target.value)}
                  placeholder={'Trending\nViral\nEntertainment'}
                />

                <div className="form-actions">
                  <button className="primary-button" type="submit">
                    Simpan Semua Pengaturan
                  </button>
                </div>
              </form>
            </>
          )}

          <footer className="admin-footer">
            DoksliVirall Admin <span>·</span> Control Center
          </footer>
        </section>
      </section>
    </main>
  );
}
