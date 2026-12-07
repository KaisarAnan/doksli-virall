import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search, Orbit, Menu, X, ChevronRight, Eye,
  ExternalLink, ArrowLeft, Home, Grid3X3
} from 'lucide-react';
import { supabase } from './supabase';

type LinkItem = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  target_url: string;
  public_view_count: number;
  category_id: string | null;
};

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Route = {
  path: string;
  page: string;
  slug?: string;
};

function getRoute(): Route {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const parts = path.split('/').filter(Boolean);

  if (path === '/') return { path, page: 'home' };
  if (path === '/search') return { path, page: 'search' };
  if (path === '/kategori') return { path, page: 'categories' };
  if (parts[0] === 'kategori' && parts[1]) {
    return { path, page: 'category', slug: parts[1] };
  }
  if (parts[0] === 'konten' && parts[1]) {
    return { path, page: 'detail', slug: parts[1] };
  }
  return { path, page: 'notfound' };
}

export default function App() {
  const [items, setItems] = useState<LinkItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [route, setRoute] = useState<Route>(getRoute);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function navigate(path: string) {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(getRoute());
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  useEffect(() => {
    const handleBack = () => {
      setRoute(getRoute());
      setMenuOpen(false);
    };
    window.addEventListener('popstate', handleBack);
    return () => window.removeEventListener('popstate', handleBack);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadData() {
      if (!supabase) {
        setError('Konfigurasi Supabase belum diisi.');
        setLoading(false);
        return;
      }

      const [linksResult, categoriesResult] = await Promise.all([
        supabase.from('links')
          .select('id,title,description,thumbnail_url,target_url,public_view_count,category_id')
          .eq('is_published', true)
          .order('created_at', { ascending: false }),
        supabase.from('categories')
          .select('id,name,slug')
          .eq('is_active', true)
          .order('name', { ascending: true })
      ]);

      if (!active) return;

      if (linksResult.error) {
        setError(linksResult.error.message);
      } else {
        setItems((linksResult.data || []) as LinkItem[]);
      }

      if (categoriesResult.error) {
        console.error(categoriesResult.error.message);
      } else {
        setCategories((categoriesResult.data || []) as Category[]);
      }

      setLoading(false);
    }

    loadData();
    return () => { active = false; };
  }, []);

  const currentCategory = categories.find(
    category => category.slug === route.slug
  );

  const currentItem = items.find(item => item.id === route.slug);

  const viewedItemRef = useRef<string | null>(null);

  useEffect(() => {
    if (route.page !== 'detail') {
      viewedItemRef.current = null;
      return;
    }

    if (!supabase || !currentItem || viewedItemRef.current === currentItem.id) {
      return;
    }

    viewedItemRef.current = currentItem.id;

    void supabase.rpc('increment_link_internal_view', {
      p_link_id: currentItem.id
    }).then(({ error }) => {
      if (error) console.error('Gagal mencatat view:', error.message);
    });
  }, [route.page, currentItem?.id]);


  const searchResults = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return [];
    return items.filter(item => item.title.toLowerCase().includes(keyword));
  }, [items, query]);

  const categoryItems = currentCategory
    ? items.filter(item => item.category_id === currentCategory.id)
    : [];

  function openLink(item: LinkItem) {
    window.open(item.target_url, '_blank', 'noopener,noreferrer');
    if (supabase) {
      void supabase.rpc('increment_link_click', { link_id: item.id });
    }
  }

  function Card({ item }: { item: LinkItem }) {
    return (
      <article className="card">
        <button
          className="card-image"
          onClick={() => navigate(`/konten/${item.id}`)}
          aria-label={`Lihat ${item.title}`}
        >
          {item.thumbnail_url ? (
            <img src={item.thumbnail_url} alt={item.title} loading="lazy" />
          ) : (
            <div className="thumb-placeholder"><Orbit size={28} /></div>
          )}
        </button>
        <div className="card-body">
          <h3>{item.title}</h3>
          <p>{item.description || 'Buka konten untuk melihat selengkapnya.'}</p>
          <div className="card-views">
            <Eye size={14} />
            <span>{Number(item.public_view_count || 0).toLocaleString('id-ID')} kali dilihat</span>
          </div>
          <button
            className="watch-button"
            onClick={() => navigate(`/konten/${item.id}`)}
          >
            Lihat detail <ChevronRight size={15} />
          </button>
        </div>
      </article>
    );
  }

  function Cards({ data }: { data: LinkItem[] }) {
    if (loading) {
      return <p className="notice">Memuat konten...</p>;
    }
    if (error) return <p className="notice">{error}</p>;
    if (!data.length) return <p className="notice">Belum ada konten di halaman ini.</p>;

    return <div className="cards">{data.map(item => (
      <Card key={item.id} item={item} />
    ))}</div>;
  }

  function PageTitle({ eyebrow, title, description }: {
    eyebrow: string; title: string; description?: string;
  }) {
    return (
      <div className="page-title">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p className="sub">{description}</p>}
      </div>
    );
  }

  return (
    <main className="shell">
      <nav className="nav">
        <button className="brand" onClick={() => navigate('/')}>
          <span className="brand-icon"><Orbit size={21} /></span>
          <span>Doksli<span className="brand-accent">Virall</span></span>
        </button>

        <div className="nav-actions">
          <button className="nav-link" onClick={() => navigate('/')}>Home</button>
          <button className="nav-link" onClick={() => navigate('/search')}>Search</button>
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <>
          <button className="menu-backdrop" onClick={() => setMenuOpen(false)} aria-label="Tutup menu" />
          <aside className="category-menu">
            <div className="menu-heading">
              <h3>Navigasi</h3>
              <button className="menu-close" onClick={() => setMenuOpen(false)}><X size={18} /></button>
            </div>
            <button className="category-option" onClick={() => navigate('/')}>Home <ChevronRight size={16} /></button>
            <button className="category-option" onClick={() => navigate('/search')}>Search <ChevronRight size={16} /></button>
            <button className="category-option" onClick={() => navigate('/kategori')}>Semua kategori <ChevronRight size={16} /></button>
            {categories.map(category => (
              <button className="category-option" key={category.id}
                onClick={() => navigate(`/kategori/${category.slug}`)}>
                {category.name}<ChevronRight size={16} />
              </button>
            ))}
          </aside>
        </>
      )}

      <div key={route.path} className="page-transition">
        {route.page === 'home' && (
          <>
            <section className="hero">
              <div className="hero-glow" />
              <span className="eyebrow">DOKSLIVIRALL</span>
              <h1>Temukan doksli<br /><span>favorit mu</span></h1>
              <p className="sub">Jelajahi kumpulan konten pilihan</p>
              <form className="search-entry" onSubmit={event => { event.preventDefault(); navigate('/search'); }}>
                <Search size={19} />
                <input
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Ketik untuk mencari konten..."
                  aria-label="Cari konten"
                />
              </form>

              {query.trim() && (
                <div className="home-search-results">
                  {searchResults.length ? (
                    searchResults.slice(0, 6).map(item => (
                      <button
                        key={item.id}
                        className="home-search-result"
                        onClick={() => navigate(`/konten/${item.id}`)}
                      >
                        <Search size={16} />
                        <span>{item.title}</span>
                        <ChevronRight size={16} />
                      </button>
                    ))
                  ) : (
                    <p className="home-search-empty">Konten tidak ditemukan.</p>
                  )}
                </div>
              )}
            </section>

            <section className="collection">
              <div className="section-head">
                <div><span className="eyebrow">EXPLORE</span><h2>Kategori</h2></div>
                <button className="text-link" onClick={() => navigate('/kategori')}>Lihat semua <ChevronRight size={15} /></button>
              </div>
              <div className="category-chips">
                {categories.map(category => (
                  <button key={category.id} className="category-chip"
                    onClick={() => navigate(`/kategori/${category.slug}`)}>
                    {category.name}
                  </button>
                ))}
                {!categories.length && <span className="muted">Belum ada kategori.</span>}
              </div>
            </section>

            <section className="collection">
              <div className="section-head">
                <div><span className="eyebrow">LATEST</span><h2>Konten terbaru</h2></div>
                <span className="count">{items.length} konten</span>
              </div>
              <Cards data={items.slice(0, 8)} />
            </section>
          </>
        )}

        {route.page === 'search' && (
          <section className="page-section">
            <PageTitle eyebrow="SEARCH" title="Cari konten" description="Masukkan judul konten yang ingin kamu cari." />
            <label className="search search-page">
              <Search size={18} />
              <input value={query} onChange={event => setQuery(event.target.value)}
                placeholder="Ketik judul konten..." autoFocus />
              {query && <button className="clear-search" onClick={() => setQuery('')}>×</button>}
            </label>
            <div className="section-head">
              <h2>Hasil pencarian</h2>
              <span className="count">{searchResults.length} konten</span>
            </div>
            {!query.trim() ? <p className="notice">Ketik judul untuk mulai mencari.</p> : <Cards data={searchResults} />}
          </section>
        )}

        {route.page === 'categories' && (
          <section className="page-section">
            <PageTitle eyebrow="BROWSE" title="Semua kategori" description="Pilih kategori untuk melihat kontennya." />
            <div className="category-list">
              {categories.map(category => (
                <button key={category.id} className="category-row"
                  onClick={() => navigate(`/kategori/${category.slug}`)}>
                  <span><Grid3X3 size={17} /> {category.name}</span>
                  <ChevronRight size={18} />
                </button>
              ))}
              {!categories.length && <div className="category-empty">
                <div className="category-empty-icon"><Grid3X3 size={27} /></div>
                <h3>Belum ada kategori</h3>
                <p>Kategori pilihan akan muncul di sini setelah ditambahkan melalui Admin.</p>
              </div>}
            </div>
          </section>
        )}

        {route.page === 'category' && (
          <section className="page-section">
            <button className="back-button" onClick={() => navigate('/kategori')}><ArrowLeft size={16} /> Semua kategori</button>
            <PageTitle eyebrow="CATEGORY" title={currentCategory?.name || 'Kategori tidak ditemukan'} description="Konten dalam kategori ini." />
            {!currentCategory ? (
              <div className="category-empty">
                <div className="category-empty-icon">
                  <Grid3X3 size={27} />
                </div>
                <h3>Kategori tidak ditemukan</h3>
                <p>Kategori ini mungkin sudah tidak aktif atau alamatnya salah.</p>
                <button className="watch-button" onClick={() => navigate('/kategori')}>
                  Lihat semua kategori <ChevronRight size={16} />
                </button>
              </div>
            ) : loading ? (
              <p className="notice">Memuat konten...</p>
            ) : categoryItems.length === 0 ? (
              <div className="category-empty">
                <div className="category-empty-icon">
                  <Orbit size={27} />
                </div>
                <h3>Belum ada konten</h3>
                <p>Konten untuk kategori ini akan muncul setelah ditambahkan melalui Admin.</p>
              </div>
            ) : (
              <Cards data={categoryItems} />
            )}
          </section>
        )}

        {route.page === 'detail' && (
          <section className="page-section">
            <button className="back-button" onClick={() => window.history.length > 1 ? window.history.back() : navigate('/')}>
              <ArrowLeft size={16} /> Kembali
            </button>
            {!currentItem ? (
              <p className="notice">{loading ? 'Memuat detail konten...' : 'Konten tidak ditemukan atau tidak dipublikasikan.'}</p>
            ) : (
              <article className="detail-card">
                {currentItem.thumbnail_url && <img className="detail-image" src={currentItem.thumbnail_url} alt={currentItem.title} />}
                <span className="eyebrow">DETAIL KONTEN</span>
                <h1>{currentItem.title}</h1>
                <p>{currentItem.description || 'Tidak ada deskripsi untuk konten ini.'}</p>
                <div className="detail-views">
                  <Eye size={16} />
                  <span>{Number(currentItem.public_view_count || 0).toLocaleString('id-ID')} kali dilihat</span>
                </div>
                <button className="watch-button detail-button" onClick={() => openLink(currentItem)}>
                  Buka konten <ExternalLink size={16} />
                </button>
              </article>
            )}
          </section>
        )}

        {route.page === 'notfound' && (
          <section className="page-section">
            <PageTitle eyebrow="404" title="Halaman tidak ditemukan" />
            <button className="watch-button" onClick={() => navigate('/')}>Kembali ke Home <Home size={16} /></button>
          </section>
        )}
      </div>

      <footer>
        <span>DoksliVirall</span>
        <span>© {new Date().getFullYear()} · Digital Link Gallery</span>
      </footer>
    </main>
  );
}
