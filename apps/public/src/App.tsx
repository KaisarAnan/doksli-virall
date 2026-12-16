import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search, Radio, Menu, X, ChevronRight, Eye, Heart, Share2,
  ExternalLink, ArrowLeft, ArrowUp, Home, Grid3X3, Volume2, VolumeX, Sun, Moon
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

type SiteSetting = {
  setting_key: string;
  setting_value: unknown;
};

function getSetting<T>(settings: SiteSetting[], key: string, fallback: T): T {
  const setting = settings.find(item => item.setting_key === key);
  return setting ? (setting.setting_value as T) : fallback;
}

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
  if (path === '/favorites') return { path, page: 'favorites' };
  if (path === '/kategori') return { path, page: 'categories' };
  if (parts[0] === 'kategori' && parts[1]) return { path, page: 'category', slug: parts[1] };
  if (parts[0] === 'konten' && parts[1]) return { path, page: 'detail', slug: parts[1] };
  return { path, page: 'notfound' };
}

type VisitorProfile = {
  visitor_id: string;
  nickname: string;
};

function readVisitor(): VisitorProfile | null {
  try {
    const saved = localStorage.getItem('vt-visitor');
    if (!saved) return null;
    const visitor = JSON.parse(saved);
    if (typeof visitor.visitor_id !== 'string' || typeof visitor.nickname !== 'string') return null;
    return visitor;
  } catch {
    return null;
  }
}

export default function App() {
  const [language, setLanguage] = useState<'fil' | 'id' | 'en'>(() => {
    const v = localStorage.getItem('vt-language');
    return v === 'id' || v === 'en' ? v : 'fil';
  });
  useEffect(() => localStorage.setItem('vt-language', language), [language]);
  const words = {
    fil: ['Maligayang pagdating sa tambayan!', 'Ilagay ang iyong nickname upang makapasok.', 'Iyong nickname', 'Pumasok sa Tambayan', 'Nickname: 2–24 na karakter.', 'Wika'],
    id: ['Selamat datang di ViralTambayan!', 'Masukkan nickname untuk melanjutkan.', 'Nickname Anda', 'Masuk ke Tambayan', 'Nickname: 2–24 karakter.', 'Bahasa'],
    en: ['Welcome to ViralTambayan!', 'Enter your nickname to continue.', 'Your nickname', 'Enter Tambayan', 'Nickname: 2–24 characters.', 'Language']
  }[language];

  const ui = {
    fil: { home: 'Tahanan', search: 'Maghanap', logout: 'Mag-logout', confirmLogout: 'Sigurado ka bang gusto mong mag-logout?', searchPlaceholder: 'Maghanap ng nilalaman...', back: 'Bumalik sa Tahanan', menu: 'Buksan ang menu', theme: 'Palitan ang tema' },
    id: { home: 'Beranda', search: 'Cari', logout: 'Keluar', confirmLogout: 'Yakin ingin keluar dari ViralTambayan?', searchPlaceholder: 'Cari konten...', back: 'Kembali ke Beranda', menu: 'Buka menu', theme: 'Ubah tema' },
    en: { home: 'Home', search: 'Search', logout: 'Log out', confirmLogout: 'Are you sure you want to log out of ViralTambayan?', searchPlaceholder: 'Search content...', back: 'Back to Home', menu: 'Open menu', theme: 'Toggle theme' }
  }[language];
  const [visitor, setVisitor] = useState<VisitorProfile | null>(readVisitor);
  const [tutorialStep, setTutorialStep] = useState<number | null>(() =>
    localStorage.getItem('vt-tutorial-done') === 'yes' ? null : 0
  );

  const returningVisitor = useRef(Boolean(readVisitor()));

  useEffect(() => {
    if (!visitor || !returningVisitor.current || !supabase) return;
    returningVisitor.current = false;
    void (async () => {
      try {
        const response = await fetch("/api/visitor-country", { cache: "no-store" });
        const result = await response.json();
        const { error } = await supabase.rpc("touch_visitor", {
          p_visitor_id: visitor.visitor_id,
          p_country_code: result.country_code
        });
        if (error) console.error("Gagal memperbarui aktivitas:", error.message);
      } catch (error) {
        console.error("Deteksi negara gagal:", error);
      }
    })();
  }, [visitor]);
  const [nicknameInput, setNicknameInput] = useState('');

  async function loginVisitor() {
    const nickname = nicknameInput.trim();
    if (nickname.length < 2 || nickname.length > 24) {
      alert('Nickname harus 2 sampai 24 karakter.');
      return;
    }
    if (!supabase) {
      alert('Koneksi belum tersedia. Coba lagi nanti.');
      return;
    }

    const profile: VisitorProfile = {
      visitor_id: crypto.randomUUID(),
      nickname
    };

    let countryCode: string | null = null;
    try {
      const response = await fetch("/api/visitor-country", { cache: "no-store" });
      const result = await response.json();
      countryCode = result.country_code;
    } catch (error) {
      console.warn("Negara tidak terdeteksi:", error);
    }

    const { error } = await supabase.rpc("register_visitor", {
      p_visitor_id: profile.visitor_id,
      p_nickname: profile.nickname,
      p_country_code: countryCode
    });

    if (error) {
      console.error('Visitor registration failed:', error.message);
      alert('Pendaftaran gagal: ' + error.message);
      return;
    }

    try {
      localStorage.setItem('vt-visitor', JSON.stringify(profile));
      setVisitor(profile);
      setNicknameInput('');
    } catch {
      alert('Profil tidak dapat disimpan di perangkat ini.');
    }
  }

  const [items, setItems] = useState<LinkItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSetting[]>([]);
  const announcement = getSetting<{
    enabled: boolean;
    title: string;
    message: string;
    type: string;
  }>(siteSettings, 'announcement', {
    enabled: false,
    title: '',
    message: '',
    type: 'info'
  });

  const popularTags = getSetting<string[]>(siteSettings, 'popular_tags', []);
  const featuredIds = getSetting<string[]>(siteSettings, 'featured_stories', []);
  const featuredItems = featuredIds
    .map(id => items.find(item => item.id === id))
    .filter((item): item is LinkItem => Boolean(item));

  const editorPickIds = getSetting<string[]>(siteSettings, 'editors_picks', []);
  const editorPickItems = editorPickIds
    .map(id => items.find(item => item.id === id))
    .filter((item): item is LinkItem => Boolean(item));

  const [route, setRoute] = useState<Route>(getRoute);
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('vt-favorites') || '[]'); }
    catch { return []; }
  });
  const [reactions, setReactions] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('vt-reactions') || '{}'); }
    catch { return {}; }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [soundOn, setSoundOn] = useState(false);
  const [activeBanner, setActiveBanner] = useState(0);

  const [showBackToTop, setShowBackToTop] = useState(false);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('vt-theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('vt-theme', theme);
    } catch {}
  }, [theme]);

  function toggleTheme() {
    setTheme(current => current === 'dark' ? 'light' : 'dark');
  }

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 350);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  const bannerTouchStart = useRef(0);

  const audioRef = useRef<AudioContext | null>(null);


  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveBanner(current => (current + 1) % 3);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  function navigate(path: string) {

    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setRoute(getRoute());
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function playSound() {
    if (!soundOn) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = audioRef.current || new AudioContextClass();
      audioRef.current = ctx;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(620, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.045, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.12);
    } catch {
      // Audio is optional.
    }
  }

  function go(path: string) {
    playSound();
    navigate(path);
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
        setError('Hindi pa nakaayos ang koneksyon sa Supabase.');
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
      if (linksResult.error) setError(linksResult.error.message);
      else setItems((linksResult.data || []) as LinkItem[]);

      if (categoriesResult.error) console.error(categoriesResult.error.message);
      else setCategories((categoriesResult.data || []) as Category[]);

      const settingsResult = await supabase.from('site_settings')
        .select('setting_key,setting_value')
        .eq('is_public', true);

      if (settingsResult.error) console.error(settingsResult.error.message);
      else setSiteSettings((settingsResult.data || []) as SiteSetting[]);

      setLoading(false);
    }
    loadData();
    return () => { active = false; };
  }, []);

  const currentCategory = categories.find(category => category.slug === route.slug);
  const currentItem = items.find(item => item.id === route.slug);
  const viewedItemRef = useRef<string | null>(null);

  useEffect(() => {
    if (route.page !== 'detail') {
      viewedItemRef.current = null;
      return;
    }
    if (!supabase || !currentItem || viewedItemRef.current === currentItem.id) return;
    viewedItemRef.current = currentItem.id;
    void supabase.rpc('increment_link_internal_view', {
      p_link_id: currentItem.id
    }).then(({ error }) => {
      if (error) console.error('Hindi naitala ang view:', error.message);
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

  const trendingItems = useMemo(() => [...items]
    .sort((a, b) => Number(b.public_view_count || 0) - Number(a.public_view_count || 0))
    .slice(0, 4), [items]);

  function toggleFavorite(id: string) {
    setFavorites(current => {
      const next = current.includes(id)
        ? current.filter(itemId => itemId !== id)
        : [...current, id];
      localStorage.setItem('vt-favorites', JSON.stringify(next));
      return next;
    });
  }

  function setItemReaction(id: string, reaction: string) {
    setReactions(current => {
      const next = { ...current };
      if (next[id] === reaction) delete next[id];
      else next[id] = reaction;
      localStorage.setItem('vt-reactions', JSON.stringify(next));
      return next;
    });
  }

  async function shareItem(item: LinkItem) {
    const url = window.location.origin + '/konten/' + item.id;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text: item.description || item.title, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        alert('Link berhasil disalin!');
      } else {
        window.open('https://wa.me/?text=' + encodeURIComponent(item.title + ' ' + url), '_blank');
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        window.open('https://wa.me/?text=' + encodeURIComponent(item.title + ' ' + url), '_blank');
      }
    }
  }

  function shareWhatsApp(item: LinkItem) {
    const url = window.location.origin + '/konten/' + item.id;
    const text = item.title + ' ' + url;
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
  }

  function openLink(item: LinkItem) {
    window.open(item.target_url, '_blank', 'noopener,noreferrer');
    if (supabase) {
      void supabase.rpc('increment_link_click', { link_id: item.id });
    }
  }

  function Skeletons() {
    return (
      <div className="cards">
        {Array.from({ length: 4 }).map((_, i) => (
          <div className="skeleton-card" key={i}>
            <div className="skeleton skeleton-image" />
            <div className="skeleton-konten">
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line short" />
              <div className="skeleton skeleton-button" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  function Card({ item }: { item: LinkItem }) {
    return (
      <article className="card">
        <button className="card-image" onClick={() => go(`/konten/${item.id}`)} aria-label={`Tingnan ang ${item.title}`}>
          {item.thumbnail_url ? (
            <img src={item.thumbnail_url} alt={item.title} loading="lazy" />
          ) : (
            <div className="thumb-placeholder"><Radio size={28} /></div>
          )}
          <span className="image-label">TINGNAN ANG KUWENTO <ChevronRight size={13} /></span>
        </button>
        <div className="card-body">
          <h3>{item.title}</h3>
          <p>{item.description || 'Buksan ang post para makita ang buong detalye.'}</p>
          <div className="card-views">
            <Eye size={14} />
            <span>{Number(item.public_view_count || 0).toLocaleString('en-PH')} pagtingin</span>
          </div>
          <div className="card-actions">
            <button
              className={favorites.includes(item.id) ? 'favorite-button active' : 'favorite-button'}
              onClick={() => toggleFavorite(item.id)}
              aria-label="Idagdag o alisin sa paborito"
              aria-pressed={favorites.includes(item.id)}
            >
              <Heart size={16} fill={favorites.includes(item.id) ? 'currentColor' : 'none'} />
              {favorites.includes(item.id) ? 'Naka-save' : 'Paborito'}
            </button>
            <button className="share-button" onClick={() => shareItem(item)}>
              <Share2 size={16} /> Ibahagi
            </button>
          </div>
          <button className="watch-button" onClick={() => go(`/konten/${item.id}`)}>
            Panoorin <ChevronRight size={15} />
          </button>
        </div>
      </article>
    );
  }

  function Cards({ data }: { data: LinkItem[] }) {
    if (loading) return <Skeletons />;
    if (error) return <p className="notice">{error}</p>;
    if (!data.length) return <p className="notice">Belum ada konten di halaman ini.</p>;
    return <div className="cards">{data.map(item => <Card key={item.id} item={item} />)}</div>;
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

  if (!visitor) {
    return (
      <main className="shell">
        <section style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px'
        }}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void loginVisitor();
            }}
            className="visitor-login-card"
          >
            <div className="visitor-login-top">
              <span className="visitor-login-mark">◉</span>
              <label className="visitor-language">{words[5]}
                <select value={language} onChange={e => setLanguage(e.target.value as 'fil' | 'id' | 'en')}>
                  <option value="fil">Filipino</option>
                  <option value="id">Indonesia</option>
                  <option value="en">English</option>
                </select>
              </label>
            </div>
            <h1 className="visitor-login-title">Viral<span>Tambayan</span></h1>
            <p className="visitor-login-desc">{words[0]}<br />{words[1]}</p>
            <input
              value={nicknameInput}
              onChange={(event) => setNicknameInput(event.target.value)}
              placeholder={words[2]}
              minLength={2}
              maxLength={24}
              required
              autoComplete="nickname"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '15px',
                borderRadius: '12px',
                border: '1px solid #303945',
                background: '#101216',
                color: '#E0E3E7',
                fontSize: '16px',
                marginBottom: '14px'
              }}
            />
            <button
              type="submit"
              className="watch-button"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {words[3]} <ChevronRight size={17} />
            </button>
            <small style={{ display: 'block', marginTop: '18px', color: '#929BA6' }}>
              {words[4]}
            </small>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="shell">
      <nav className="nav">
          <button className="theme-toggle" onClick={toggleTheme} aria-label={ui.theme} title={ui.theme}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        <button className="brand" onClick={() => go('/')}>
          <span className="brand-icon"><Radio size={22} /></span>
          <span>Viral<span className="brand-accent">Tambayan</span></span>
        </button>

        <div className="nav-actions">
          <button className="nav-link" onClick={() => go('/')}>{ui.home}</button>
          <button className="nav-link" onClick={() => go('/search')}>{ui.search}</button>
          <button
            className="nav-link"
            onClick={() => {
              if (window.confirm(ui.confirmLogout)) {
                localStorage.removeItem('vt-visitor');
                setVisitor(null);
                setMenuOpen(false);
              }
            }}
          >
            Keluar
          </button>
          <button className="sound-button" onClick={() => setSoundOn(!soundOn)} aria-label="Aktifkan atau matikan suara">
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={ui.menu}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <>
          <button className="menu-backdrop" onClick={() => setMenuOpen(false)} aria-label="Tutup menu" />
          <aside className="category-menu">
            <div className="menu-heading">
              <h3>Tuklasin</h3>
              <button className="menu-close" onClick={() => setMenuOpen(false)}><X size={18} /></button>
            </div>
            <button className="category-option" onClick={() => go('/')}>{ui.home} <ChevronRight size={16} /></button>
            <button className="category-option" onClick={() => go('/search')}>{ui.search} <ChevronRight size={16} /></button>
            <button className="category-option" onClick={() => go('/kategori')}>Lahat ng Kategorya <ChevronRight size={16} /></button>
            {categories.map(category => (
              <button className="category-option" key={category.id} onClick={() => go(`/kategori/${category.slug}`)}>
                {category.name}<ChevronRight size={16} />
              </button>
            ))}
          </aside>
        </>
      )}

      <div key={route.path} className="page-transition">
        {route.page === 'home' && (
          <>

            <section className="home-banner" onTouchStart={event => { bannerTouchStart.current = event.touches[0].clientX; }} onTouchEnd={event => { const distance = event.changedTouches[0].clientX - bannerTouchStart.current; if (Math.abs(distance) > 45) setActiveBanner(current => (current + (distance < 0 ? 1 : 2)) % 3); }}>
              <div className="banner-track" style={{ transform: "translateX(-" + (activeBanner * 100) + "%)" }}>
                <article className="banner-slide banner-one">
                  <span className="banner-kicker">VIRALTAMBAYAN • 01</span>
                  <h2>WELCOME SA <em>TAMBAYAN.</em></h2>
                  <p>Mga kuwento at paksang pinag-uusapan. Tuklasin ang mga bagong nilalaman dito.</p>
                </article>
                <article className="banner-slide banner-two">
                  <span className="banner-kicker">TUKLASIN • 02</span>
                  <h2>HANAPIN ANG <em>GUSTO MO.</em></h2>
                  <p>Tuklasin ang iba't ibang kategorya at hanapin ang kuwentong gusto mong basahin.</p>
                </article>
                <article className="banner-slide banner-three">
                  <span className="banner-kicker">MADALING MANOOD • 03</span>
                  <h2>ISANG TAP <em>LANG.</em></h2>
                  <p>Pumili ng post at pindutin ang Tonton para buksan ang link.</p>
                </article>
              </div>
              <div className="banner-controls">
                <div className="banner-dots">
                  {[0, 1, 2].map(index => (
                    <button key={index} type="button"
                      className={activeBanner === index ? 'active' : ''}
                      aria-label={'Slide ' + (index + 1)}
                      onClick={() => setActiveBanner(index)}
                    />
                  ))}
                </div>
                <div className="banner-arrows">
                  <button type="button" aria-label="Previous slide"
                    onClick={() => setActiveBanner(current => (current + 2) % 3)}>‹</button>
                  <button type="button" aria-label="Next slide"
                    onClick={() => setActiveBanner(current => (current + 1) % 3)}>›</button>
                </div>
              </div>
            </section>

            {announcement.enabled && announcement.title && (
              <section className="announcement-banner" aria-live="polite">
                <span className="announcement-label">PAUNAWA</span>
                <div className="announcement-content">
                  <h3>{announcement.title}</h3>
                  {announcement.message && <p>{announcement.message}</p>}
                </div>
              </section>
            )}

            <section className="hero">
              <div className="hero-decoration">VT.</div>
              <div className="hero-copy">
                
                
                
                <form className="search-entry" onSubmit={event => { event.preventDefault(); go('/search'); }}>
                  <Search size={19} />
                  <input value={query} onChange={event => setQuery(event.target.value)}
                    placeholder={ui.searchPlaceholder} aria-label={ui.search} />
                  <button type="submit" aria-label="Maghanap"><ChevronRight size={19} /></button>
                </form>
                {query.trim() && (
                  <div className="home-search-results">
                    {searchResults.length ? searchResults.slice(0, 6).map(item => (
                      <button key={item.id} className="home-search-result" onClick={() => go(`/konten/${item.id}`)}>
                        <Search size={16} /><span>{item.title}</span><ChevronRight size={16} />
                      </button>
                    )) : <p className="home-search-empty">Tidak ada konten ditemukan.</p>}
                  </div>
                )}
              </div>
              <div className="hero-stamp"><Radio size={17} /> ANG IYONG ONLINE NA TAMBAYAN</div>
            </section>

            <section className="collection">
              <div className="section-head">

                <div><span className="eyebrow">HANAPIN ANG GUSTO MO</span><h2>Mga Kategorya<span className="red-dot">.</span></h2></div>
                <button className="text-link" onClick={() => go('/kategori')}>Tingnan lahat <ChevronRight size={15} /></button>
              </div>
              <div className="category-chips">
                {categories.map(category => (
                  <button key={category.id} className="category-chip" onClick={() => go(`/kategori/${category.slug}`)}>
                    {category.name}<span>↗</span>
                  </button>
                ))}
                {!categories.length && <span className="muted">Wala pang kategorya.</span>}
              </div>
            </section>

            {popularTags.length > 0 && (
              <section className="collection">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">PAKSA NGAYON</span>
                    <h2>Popular Tags<span className="red-dot">.</span></h2>
                  </div>
                </div>
                <div className="popular-tags">
                  {popularTags.map((tag, index) => (
                    <button key={tag + index} className="popular-tag"
                      onClick={() => { setQuery(tag); go('/search'); }}>
                      #{tag}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {featuredItems.length > 0 && (
              <section className="collection">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">PINILI NG EDITOR</span>
                    <h2>Featured Stories<span className="red-dot">.</span></h2>
                  </div>
                  <span className="count">{featuredItems.length} tampok</span>
                </div>
                <Cards data={featuredItems} />
              </section>
            )}

            {editorPickItems.length > 0 && (
              <section className="collection">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">REKOMENDASYON NG EDITOR</span>
                    <h2>Editor's Picks<span className="red-dot">.</span></h2>
                  </div>
                  <span className="count">{editorPickItems.length} pinili</span>
                </div>
                <Cards data={editorPickItems} />
              </section>
            )}

            {trendingItems.length > 0 && (
              <section className="collection">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">PINAKAMARAMING PAGTINGIN</span>
                    <h2>Trending Ngayon<span className="red-dot">.</span></h2>
                  </div>
                  <span className="count">Top {trendingItems.length}</span>
                </div>
                <Cards data={trendingItems} />
              </section>
            )}

            <section className="collection">
              <div className="section-head">
                <div>

            <span className="eyebrow">MGA BAGONG NILALAMAN</span><h2>Bago<span className="red-dot">.</span></h2></div>
                <span className="count">{items.length} konten</span>
              </div>
              <Cards data={items.slice(0, 8)} />
            </section>
          </>
        )}

        {route.page === 'favorites' && (
          <section className="page-section">
            <PageTitle
              eyebrow="NATIPID NA NILALAMAN"
              title="Aking mga Paborito"
              description="Dito makikita ang lahat ng nilalamang iyong na-save."
            />
            {loading ? (
              <Skeletons />
            ) : favorites.length === 0 ? (
              <div className="category-empty">
                <div className="category-empty-icon"><Heart size={27} /></div>
                <h3>Wala ka pang paborito</h3>
                <p>Pindutin ang Paborito sa isang post para maidagdag ito rito.</p>
                <button className="watch-button" onClick={() => go('/')}>
                  Mag-explore ng nilalaman <ChevronRight size={16} />
                </button>
              </div>
            ) : (
              <>
                <div className="section-head">
                  <h2>Mga Na-save</h2>
                  <span className="count">{favorites.length} paborito</span>
                </div>
                <Cards data={items.filter(item => favorites.includes(item.id))} />
              </>
            )}
          </section>
        )}

        {route.page === 'search' && (
          <section className="page-section">
            <PageTitle eyebrow="CARI KONTEN" title="Ano ang gusto mong hanapin?" description="Ilagay ang pamagat ng nilalamang gusto mong makita." />
            <label className="search search-page">
              <Search size={18} />
              <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Isulat ang pamagat ng nilalaman..." autoFocus />
              {query && <button className="clear-search" onClick={() => setQuery('')}>×</button>}
            </label>
            <div className="section-head"><h2>Mga Resulta ng Paghahanap</h2><span className="count">{searchResults.length} konten</span></div>
            {!query.trim() ? <p className="notice">Mag-type para magsimulang maghanap.</p> : <Cards data={searchResults} />}
          </section>
        )}

        {route.page === 'categories' && (
          <section className="page-section">
            <PageTitle eyebrow="JELAJAHI" title="Lahat ng Kategorya" description="Pumili ng kategorya para makita ang mga nilalaman." />
            <div className="category-list">
              {categories.map(category => (
                <button key={category.id} className="category-row" onClick={() => go(`/kategori/${category.slug}`)}>
                  <span><Grid3X3 size={17} /> {category.name}</span><ChevronRight size={18} />
                </button>
              ))}
              {!categories.length && <div className="category-empty">
                <div className="category-empty-icon"><Grid3X3 size={27} /></div>
                <h3>Wala pang kategorya</h3>
                <p>Kategori akan muncul di sini setelah ditambahkan melalui Admin.</p>
              </div>}
            </div>
          </section>
        )}

        {route.page === 'category' && (
          <section className="page-section">
            <button className="back-button" onClick={() => go('/kategori')}><ArrowLeft size={16} /> Lahat ng Kategorya</button>
            <PageTitle eyebrow="KATEGORI" title={currentCategory?.name || 'Hindi makita ang kategorya'} description="Mga nilalaman sa kategoryang ito." />
            {!currentCategory ? (
              <div className="category-empty">
                <div className="category-empty-icon"><Grid3X3 size={27} /></div>
                <h3>Hindi makita ang kategorya</h3>
                <p>Kategori mungkin sudah tidak aktif atau alamatnya salah.</p>
                <button className="watch-button" onClick={() => go('/kategori')}>Tingnan lahat <ChevronRight size={16} /></button>
              </div>
            ) : loading ? <Skeletons /> : categoryItems.length === 0 ? (
              <div className="category-empty">
                <div className="category-empty-icon"><Radio size={27} /></div>
                <h3>Belum ada konten</h3>
                <p>Konten akan muncul di sini setelah ditambahkan melalui Admin.</p>
              </div>
            ) : <Cards data={categoryItems} />}
          </section>
        )}

        {route.page === 'detail' && (
          <section className="page-section">
            <button className="back-button" onClick={() => window.history.length > 1 ? window.history.back() : go('/')}>
              <ArrowLeft size={16} /> Bumalik
            </button>
            {!currentItem ? (
              <p className="notice">{loading ? 'Memuat detail konten...' : 'Konten tidak ditemukan atau belum dipublikasikan.'}</p>
            ) : (
              <article className="detail-card">
                {currentItem.thumbnail_url && (
                  <div className="detail-image-wrap">
                    <img className="detail-image" src={currentItem.thumbnail_url} alt={currentItem.title} />
                  </div>
                )}
                <span className="eyebrow">TUNGKOL SA NILALAMAN</span>
                <h1>{currentItem.title}</h1>
                <p>{currentItem.description || 'Walang paglalarawan para sa nilalamang ito.'}</p>
                <div className="detail-views"><Eye size={16} /><span>{Number(currentItem.public_view_count || 0).toLocaleString('en-PH')} pagtingin</span></div>
                <div className="detail-reactions">
                  <span className="reaction-label">Ano ang masasabi mo?</span>
                  <div className="reaction-options">
                    {[
                      { value: 'like', emoji: '👍', label: 'Gusto ko' },
                      { value: 'love', emoji: '❤️', label: 'Gustong-gusto' },
                      { value: 'fun', emoji: '😂', label: 'Nakakatawa' }
                    ].map(reaction => (
                      <button
                        key={reaction.value}
                        className={reactions[currentItem.id] === reaction.value ? 'reaction-button active' : 'reaction-button'}
                        onClick={() => setItemReaction(currentItem.id, reaction.value)}
                        aria-pressed={reactions[currentItem.id] === reaction.value}
                        aria-label={reaction.label}
                      >
                        {reaction.emoji}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="detail-share">
                  <button className="share-button" onClick={() => shareItem(currentItem)}>
                    <Share2 size={16} /> Ibahagi
                  </button>
                  <button className="whatsapp-button" onClick={() => shareWhatsApp(currentItem)}>
                    Ibahagi sa WhatsApp
                  </button>
                </div>
                <button className="watch-button detail-button" onClick={() => openLink(currentItem)}>
                  Panoorin <ExternalLink size={16} />
                </button>
              </article>
            )}
          </section>
        )}

        {route.page === 'notfound' && (
          <section className="page-section">
            <PageTitle eyebrow="404" title="Walang ganitong pahina" />
            <button className="watch-button" onClick={() => go('/')}>{ui.back} <Home size={16} /></button>
          </section>
        )}
      </div>

      {showBackToTop && (
        <button
          className="back-to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Bumalik sa itaas"
          title="Bumalik sa itaas"
        >
          <ArrowUp size={20} />
        </button>
      )}


      {tutorialStep !== null && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(0,0,0,.82)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '22px'
        }}>
          <section style={{
            width: '100%', maxWidth: '390px', padding: '26px',
            background: '#181C23', border: '1px solid #526B80',
            borderRadius: '20px', textAlign: 'center',
            boxShadow: '0 20px 70px rgba(0,0,0,.5)'
          }}>
            <div style={{ color: '#7894A8', fontSize: '12px', letterSpacing: '2px' }}>
              PANDUAN VIRALTAMBAYAN
            </div>
            <div style={{ fontSize: '34px', margin: '18px 0' }}>
              {['👋', '🔎', '📂', '📰', '▶️'][tutorialStep]}
            </div>
            <h2 style={{ color: '#E0E3E7', marginBottom: '12px' }}>
              {[
                'Maligayang pagdating!',
                'Maghanap ng kuwento',
                'Pumili ng kategorya',
                'Piliin ang nilalaman',
                'Panoorin ang kuwento'
              ][tutorialStep]}
            </h2>
            <p style={{ color: '#929BA6', lineHeight: 1.7, minHeight: '72px' }}>
              {[
                'Ito ang ViralTambayan. Dito makikita ang mga trending na kuwento at nilalaman.',
                'Gamitin ang search bar para hanapin ang kuwentong gusto mong makita.',
                'Pumili ng kategorya para mas madaling makita ang paksang interesado ka.',
                'Pindutin ang isang content card para buksan ang detalye nito.',
                'Sa detail page, pindutin ang Panoorin upang buksan ang link ng nilalaman.'
              ][tutorialStep]}
            </p>
            <div style={{ color: '#7894A8', fontSize: '12px', margin: '18px 0' }}>
              HAKBANG {tutorialStep + 1} / 5
            </div>
            <div style={{ display: 'flex', gap: '9px' }}>
              <button className="watch-button" style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => {
                  localStorage.setItem('vt-tutorial-done', 'yes');
                    if (visitor && supabase) {
                      void supabase.rpc('complete_visitor_tutorial', {
                        p_visitor_id: visitor.visitor_id
                      }).then(({ error }) => {
                        if (error) console.error('Gagal menyimpan status tutorial:', error.message);
                      });
                    }
                  setTutorialStep(null);
                }}>
                Laktawan
              </button>
              {tutorialStep > 0 && (
                <button className="watch-button" style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setTutorialStep(tutorialStep - 1)}>
                  Balik
                </button>
              )}
              <button className="watch-button" style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => {
                  if (tutorialStep === 4) {
                    localStorage.setItem('vt-tutorial-done', 'yes');
                    if (visitor && supabase) {
                      void supabase.rpc('complete_visitor_tutorial', {
                        p_visitor_id: visitor.visitor_id
                      }).then(({ error }) => {
                        if (error) console.error('Gagal menyimpan status tutorial:', error.message);
                      });
                    }
                    setTutorialStep(null);
                  } else {
                    setTutorialStep(tutorialStep + 1);
                  }
                }}>
                {tutorialStep === 4 ? 'Tapos' : 'Susunod'}
                <ChevronRight size={16} />
              </button>
            </div>
          </section>
        </div>
      )}

      <footer>      <nav className="mobile-bottom-nav" aria-label="Navigasyon sa mobile">
        <button className={route.page === 'home' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => go('/')}>
          <Home size={19} /><span>{ui.home}</span>
        </button>
        <button className={route.page === 'search' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => go('/search')}>
          <Search size={19} /><span>{ui.search}</span>
        </button>
        <button className={route.page === 'categories' || route.page === 'category' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => go('/kategori')}>
          <Grid3X3 size={19} /><span>Kategorya</span>
        </button>
        <button className={route.page === 'favorites' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => go('/favorites')}>
          <Heart size={19} /><span>Paborito</span>
        </button>
      </nav>

        <span className="footer-brand">ViralTambayan<span className="red-dot">.</span></span>
        <span>© {new Date().getFullYear()} · Ang iyong online na tambayan.</span>
      </footer>
    </main>
  );
}
