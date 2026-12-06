import { useEffect, useMemo, useState } from 'react';
import { Search, ExternalLink, Orbit } from 'lucide-react';
import { supabase } from './supabase';

type LinkItem = { id:string; title:string; description:string|null; thumbnail_url:string|null; target_url:string; click_count:number; category_id:string|null };
export default function App() {
  const [items,setItems] = useState<LinkItem[]>([]);
  const [query,setQuery] = useState('');
  const [error,setError] = useState('');
  useEffect(()=>{ (async()=>{
    if(!supabase){setError('Konfigurasi Supabase belum diisi.');return;}
    const {data,error}=await supabase.from('links').select('id,title,description,thumbnail_url,target_url,click_count,category_id').eq('is_published',true).order('created_at',{ascending:false});
    if(error) setError(error.message); else setItems((data||[]) as LinkItem[]);
  })(); },[]);
  const filtered=useMemo(()=>items.filter(x=>(x.title+' '+(x.description||'')).toLowerCase().includes(query.toLowerCase())),[items,query]);
  async function openLink(item:LinkItem){ if(supabase) await supabase.rpc('increment_link_click',{link_id:item.id}); window.open(item.target_url,'_blank','noopener,noreferrer'); }
  return <main className="shell"><nav className="nav"><div className="brand"><Orbit size={22}/> Doksli<span>Virall</span></div><a href="#koleksi">Koleksi</a></nav>
    <section className="hero"><p className="eyebrow">DIGITAL LINK GALLERY</p><h1>Temukan tautan<br/><span>favoritmu.</span></h1><p className="sub">Kumpulan tautan pilihan dalam satu ruang.</p>
      <label className="search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari koleksi..." /></label></section>
    <section id="koleksi"><div className="section-head"><div><p className="eyebrow">DISCOVER</p><h2>Koleksi terbaru</h2></div><small>{filtered.length} tautan</small></div>
      {error&&<p className="notice">{error}</p>}
      {!error&&filtered.length===0&&<p className="notice">Belum ada konten yang dipublikasikan.</p>}
      <div className="cards">{filtered.map(item=><article className="card" key={item.id}>
        {item.thumbnail_url?<img src={item.thumbnail_url} alt="" />:<div className="thumb"><Orbit size={30}/></div>}
        <div className="card-body"><h3>{item.title}</h3><p>{item.description||'Buka tautan untuk melihat selengkapnya.'}</p><button onClick={()=>openLink(item)}>Buka tautan <ExternalLink size={15}/></button></div>
      </article>)}</div>
    </section><footer>© {new Date().getFullYear()} DoksliVirall · Digital Link Gallery</footer></main>;
}