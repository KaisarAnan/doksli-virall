import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  Orbit,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';
import { supabase } from './supabase';

type LinkItem = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  target_url: string;
  click_count: number;
  category_id: string | null;
};

type Category = {
  id: string;
  name: string;
  slug: string;
};

export default function App() {
  const [items, setItems] = useState<LinkItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadData() {
      if (!supabase) {
        setError('Konfigurasi Supabase belum diisi.');
        setLoading(false);
        return;
      }

      const [linksResult, categoriesResult] = await Promise.all([
        supabase
          .from('links')
          .select('id,title,description,thumbnail_url,target_url,click_count,category_id')
          .eq('is_published', true)
          .order('created_at', { ascending: false }),

        supabase
          .from('categories')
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
        console.error('Gagal memuat kategori:', categoriesResult.error.message);
      } else {
        setCategories((categoriesResult.data || []) as Category[]);
      }

      setLoading(false);
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = (
        item.title + ' ' + (item.description || '')
      ).toLowerCase().includes(query.toLowerCase());

      const matchesCategory =
        selectedCategory === 'all' ||
        item.category_id === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [items, query, selectedCategory]);

  const selectedName =
    selectedCategory === 'all'
      ? 'Semua kategori'
      : categories.find(category => category.id === selectedCategory)?.name || 'Kategori';

  function chooseCategory(id: string) {
    setSelectedCategory(id);
    setMenuOpen(false);
  }

  function openLink(item: LinkItem) {
    window.open(item.target_url, '_blank', 'noopener,noreferrer');

    if (supabase) {
      void supabase.rpc('increment_link_click', { link_id: item.id });
    }
  }

  return (
    <main className="shell">
      <nav className="nav">
        <a className="brand" href="#">
          <span className="brand-icon"><Orbit size={21} /></span>
          <span>Doksli<span className="brand-accent">Virall</span></span>
        </a>

        <div className="nav-actions">
          <a className="nav-link" href="#koleksi">Koleksi</a>
          <button
            className={`menu-button ${menuOpen ? 'active' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu kategori'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <>
          <button
            className="menu-backdrop"
            aria-label="Tutup menu"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="category-menu">
            <div className="menu-heading">
              <div>
                <span className="eyebrow">NAVIGATION</span>
                <h3>Pilih kategori</h3>
              </div>
              <button
                className="menu-close"
                onClick={() => setMenuOpen(false)}
                aria-label="Tutup"
              >
                <X size={18} />
              </button>
            </div>

            <button
              className={`category-option ${selectedCategory === 'all' ? 'selected' : ''}`}
              onClick={() => chooseCategory('all')}
            >
              <span>Semua</span>
              <ChevronRight size={17} />
            </button>

            {categories.map(category => (
              <button
                className={`category-option ${selectedCategory === category.id ? 'selected' : ''}`}
                key={category.id}
                onClick={() => chooseCategory(category.id)}
              >
                <span>{category.name}</span>
                <ChevronRight size={17} />
              </button>
            ))}

            {categories.length === 0 && (
              <p className="menu-empty">Belum ada kategori aktif.</p>
            )}
          </aside>
        </>
      )}

      <section className="hero">
        <div className="hero-glow" />
        <span className="eyebrow">DIGITAL LINK GALLERY</span>
        <h1>
          Temukan tautan
          <br />
          <span>favoritmu.</span>
        </h1>
        <p className="sub">
          Kumpulan tautan pilihan dalam satu ruang.
        </p>

        <label className="search">
          <Search size={18} />
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Cari koleksi..."
          />
          <kbd>⌕</kbd>
        </label>
      </section>

      <section id="koleksi" className="collection">
        <div className="section-head">
          <div>
            <span className="eyebrow">DISCOVER</span>
            <h2>Koleksi pilihan</h2>
            <p className="active-category">{selectedName}</p>
          </div>
          <span className="count">{loading ? '...' : `${filtered.length} tautan`}</span>
        </div>

        {error && <p className="notice">{error}</p>}

        {loading && (
          <div className="cards">
            {[1, 2, 3, 4].map(number => (
              <article className="card skeleton-card" key={number}>
                <div className="skeleton skeleton-image" />
                <div className="card-body">
                  <div className="skeleton skeleton-title" />
                  <div className="skeleton skeleton-description" />
                  <div className="skeleton skeleton-button" />
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <p className="notice">
            {items.length === 0
              ? 'Belum ada konten yang dipublikasikan.'
              : 'Tidak ada tautan dalam kategori atau pencarian ini.'}
          </p>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="cards">
            {filtered.map(item => (
              <article className="card" key={item.id}>
                <div className="card-image">
                  {item.thumbnail_url ? (
                    <img
                      src={item.thumbnail_url}
                      alt={item.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="thumb-placeholder">
                      <Orbit size={28} />
                    </div>
                  )}
                </div>

                <div className="card-body">
                  <h3>{item.title}</h3>
                  <p>
                    {item.description || 'Buka tautan untuk melihat selengkapnya.'}
                  </p>
                  <button
                    className="watch-button"
                    onClick={() => openLink(item)}
                  >
                    Tonton <ExternalLink size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer>
        <span>DoksliVirall</span>
        <span>© {new Date().getFullYear()} · Digital Link Gallery</span>
      </footer>
    </main>
  );
}
