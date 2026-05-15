import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory } from '../context/HistoryContext';
import { useAuth } from '../context/AuthContext';
import SearchHistoryPanel from '../components/SearchHistoryPanel';
import AuthModal from '../components/AuthModal';
import SearchAutocomplete from '../components/SearchAutocomplete';

const TABS = [
  { id: 'products', label: 'Products' },
  { id: 'flights',  label: 'Flights'  },
  { id: 'trains',   label: 'Trains'   },
];

function TabIcon({ id, active }) {
  const cls = `w-5 h-5 transition-colors ${active ? 'text-indigo-600' : 'text-white/60'}`;
  if (id === 'products') return (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
  );
  if (id === 'flights') return (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
  );
  return (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <rect x="5" y="4" width="14" height="12" rx="2" strokeLinejoin="round" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 8h8M8 11h8M9 16l-1.5 3M15 16l1.5 3" />
    </svg>
  );
}

const CITIES = ['Mumbai','Delhi','Bangalore','Chennai','Kolkata','Hyderabad','Pune','Ahmedabad','Goa','Jaipur','Lucknow','Nagpur','Amritsar','Agra','Varanasi'];

const CATEGORIES = [
  { name: 'Smartphones', emoji: '📱', q: 'samsung galaxy s24' },
  { name: 'Laptops',     emoji: '💻', q: 'macbook pro'         },
  { name: 'Headphones',  emoji: '🎧', q: 'sony wh1000xm5'      },
  { name: 'TVs',         emoji: '📺', q: 'samsung 55 qled tv'  },
  { name: 'Footwear',    emoji: '👟', q: 'nike air max'        },
  { name: 'Cameras',     emoji: '📷', q: 'canon camera'        },
  { name: 'Appliances',  emoji: '🏠', q: 'washing machine'     },
  { name: 'Earphones',   emoji: '🎵', q: 'airpods pro'         },
];

const POPULAR_PRODUCTS = ['iPhone 16','Samsung S24','MacBook Pro M3','Sony WH-1000XM5','Nike Air Max'];
const POPULAR_ROUTES = [
  { from:'Mumbai',    to:'Delhi',     type:'flights' },
  { from:'Bangalore', to:'Mumbai',    type:'flights' },
  { from:'Delhi',     to:'Agra',      type:'trains'  },
  { from:'Chennai',   to:'Bangalore', type:'trains'  },
];

const STATS = [
  { value:'50,000+', label:'Products Tracked', bg:'from-indigo-500 to-violet-600',
    svgPath:'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' },
  { value:'500+',    label:'Daily Flights',    bg:'from-sky-500 to-blue-600',
    svgPath:'M12 19l9 2-9-18-9 18 9-2zm0 0v-8' },
  { value:'300+',    label:'Train Routes',     bg:'from-violet-500 to-purple-600',
    svgPath:'M5 4h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2zm3 4h8M8 11h8' },
  { value:'100%',    label:'Free to Use',      bg:'from-emerald-500 to-teal-600',
    svgPath:'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
];

const TRAVEL_ROUTES = [
  { from:'Mumbai',    to:'Delhi',      type:'flights', bg:'from-indigo-600 to-violet-700' },
  { from:'Bangalore', to:'Chennai',    type:'flights', bg:'from-indigo-600 to-violet-700' },
  { from:'Mumbai',    to:'Hyderabad',  type:'flights', bg:'from-indigo-600 to-violet-700' },
  { from:'Delhi',     to:'Agra',       type:'trains',  bg:'from-sky-600 to-blue-700'      },
  { from:'Delhi',     to:'Varanasi',   type:'trains',  bg:'from-sky-600 to-blue-700'      },
  { from:'Mumbai',    to:'Pune',       type:'trains',  bg:'from-sky-600 to-blue-700'      },
];

const HOW_STEPS = [
  {
    svgPath: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
    title: 'Search Anything',
    desc: "Products, flights, or trains — one platform covers it all.",
  },
  {
    svgPath: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
    title: 'Compare All Prices',
    desc: 'See prices from Amazon, Flipkart, airlines, IRCTC — side by side.',
  },
  {
    svgPath: 'M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14',
    title: 'Book at Best Price',
    desc: "Click through and complete your booking directly on the provider's page.",
  },
];

function tomorrow(offset = 7) {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
}

const fadeUp = { hidden:{opacity:0,y:30}, show:{opacity:1,y:0} };
const stagger = { show:{ transition:{ staggerChildren:0.08 } } };

export default function Home() {
  const [activeTab, setActiveTab] = useState('products');
  const [showAuth, setShowAuth] = useState(false);
  const { history } = useHistory();
  const { user } = useAuth();
  const [query,  setQuery]  = useState('');
  const [from,   setFrom]   = useState('');
  const [to,     setTo]     = useState('');
  const [date,   setDate]   = useState(tomorrow());
  const [cabin,  setCabin]  = useState('economy');
  const [tClass, setTClass] = useState('SL');
  const navigate = useNavigate();

  const handleProduct = (e) => { e.preventDefault(); if (query.trim().length >= 2) navigate(`/results?q=${encodeURIComponent(query.trim())}`); };
  const handleFlight  = (e) => { e.preventDefault(); if (from&&to&&date) navigate(`/flights?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}&adults=1&class=${cabin}`); };
  const handleTrain   = (e) => { e.preventDefault(); if (from&&to&&date) navigate(`/trains?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}&class=${tClass}`); };

  return (
    <div className="min-h-screen">

      {/* ─── HERO ─────────────────────────────────────────── */}
      <section className="hero-bg relative min-h-[92vh] flex flex-col items-center justify-center px-4 py-20 overflow-hidden">

        {/* Floating preview cards */}
        <motion.div initial={{opacity:0,x:-60,y:20}} animate={{opacity:1,x:0,y:0}} transition={{delay:0.8,duration:0.7}}
          className="hidden xl:block absolute left-12 top-1/3 hero-card animate-float" style={{animationDelay:'0s'}}>
          <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider mb-1">Best Flight</p>
          <p className="font-bold text-sm">Mumbai → Delhi</p>
          <p className="text-emerald-400 font-black text-lg">₹3,499</p>
          <p className="text-[10px] text-white/50 mt-1">IndiGo · Non-stop · 2h 10m</p>
        </motion.div>

        <motion.div initial={{opacity:0,x:60,y:20}} animate={{opacity:1,x:0,y:0}} transition={{delay:1.0,duration:0.7}}
          className="hidden xl:block absolute right-12 top-1/4 hero-card animate-float" style={{animationDelay:'2s'}}>
          <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider mb-1">Best Deal</p>
          <p className="font-bold text-sm">iPhone 16 Pro</p>
          <p className="text-emerald-400 font-black text-lg">₹1,04,900</p>
          <p className="text-[10px] text-white/50 mt-1">Amazon · 8% off · Free delivery</p>
        </motion.div>

        <motion.div initial={{opacity:0,x:-40,y:-20}} animate={{opacity:1,x:0,y:0}} transition={{delay:1.2,duration:0.7}}
          className="hidden xl:block absolute left-16 bottom-1/3 hero-card animate-float" style={{animationDelay:'4s'}}>
          <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider mb-1">Train</p>
          <p className="font-bold text-sm">Delhi → Agra</p>
          <p className="text-emerald-400 font-black text-lg">₹350</p>
          <p className="text-[10px] text-white/50 mt-1">Gatimaan Express · 1h 40m</p>
        </motion.div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-4xl mx-auto text-center">

          {/* Badge */}
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.6}}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-7"
            style={{background:'rgba(129,140,248,0.15)', border:'1px solid rgba(129,140,248,0.3)', color:'#a5b4fc'}}>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            India's #1 Unified Comparison Platform
          </motion.div>

          {/* Headline */}
          <motion.h1 initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{delay:0.15,duration:0.7}}
            className="text-5xl md:text-7xl font-black text-white leading-[1.08] mb-5 tracking-tight">
            Compare Prices.<br />
            <span className="gradient-text">Travel Smart.</span>
          </motion.h1>

          <motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.3,duration:0.6}}
            className="text-lg md:text-xl text-slate-300/90 mb-10 max-w-2xl mx-auto leading-relaxed">
            Find the best deals on products, flights &amp; trains — all in one place, in seconds.
          </motion.p>

          {/* Tab switcher */}
          <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} transition={{delay:0.4,duration:0.5}}
            className="flex justify-center mb-5">
            <div className="flex gap-1 bg-white/10 backdrop-blur-xl rounded-2xl p-1 border border-white/15 shadow-2xl">
              {TABS.map((tab) => (
                <button key={tab.id} onClick={() => { setActiveTab(tab.id); setFrom(''); setTo(''); }}
                  className={`relative flex flex-col items-center gap-1 py-2.5 px-6 rounded-xl text-xs font-bold transition-all duration-200 ${
                    activeTab === tab.id ? 'text-slate-900' : 'text-white/65 hover:text-white hover:bg-white/10'
                  }`}>
                  {activeTab === tab.id && (
                    <motion.div layoutId="tab-bg" className="absolute inset-0 bg-white rounded-xl shadow-lg" transition={{type:'spring',bounce:0.25,duration:0.4}} />
                  )}
                  <span className="relative"><TabIcon id={tab.id} active={activeTab === tab.id} /></span>
                  <span className="relative">{tab.label}</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Search forms */}
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} transition={{duration:0.22}}>

              {activeTab === 'products' && (
                <form onSubmit={handleProduct} className="hero-search flex items-center gap-3 p-3 max-w-3xl mx-auto mb-5">
                  <div className="flex items-center pl-3 text-slate-300 shrink-0">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <SearchAutocomplete
                    value={query}
                    onChange={setQuery}
                    onSelect={(val) => { setQuery(val); navigate(`/results?q=${encodeURIComponent(val.trim())}`); }}
                    placeholder="Search iPhone, Samsung TV, Nike shoes..."
                    type="product"
                    className="flex-1"
                    inputClassName="w-full py-3 text-lg bg-transparent outline-none text-white placeholder-white/40"
                    autoFocus
                  />
                  <button type="submit" disabled={query.trim().length < 2}
                    className="btn-gradient px-8 py-3 text-base rounded-2xl shrink-0 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none">
                    Compare →
                  </button>
                </form>
              )}

              {activeTab === 'flights' && (
                <form onSubmit={handleFlight} className="hero-search p-5 max-w-3xl mx-auto mb-5">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    {[{label:'From',val:from,set:setFrom,ph:'Departure city',id:'hf-from'},
                      {label:'To',  val:to,  set:setTo,  ph:'Arrival city',  id:'hf-to'}].map(f => (
                      <div key={f.label} className="relative">
                        <label className="absolute top-0 left-0 text-[10px] text-indigo-300 font-black uppercase tracking-wider">{f.label}</label>
                        <input value={f.val} onChange={e=>f.set(e.target.value)} list={f.id} required
                          className="w-full pt-4 text-white bg-transparent border-b border-white/20 outline-none text-sm font-medium placeholder-white/30 focus:border-indigo-400 transition-colors" placeholder={f.ph} />
                        <datalist id={f.id}>{CITIES.map(c=><option key={c} value={c}/>)}</datalist>
                      </div>
                    ))}
                    <div className="relative">
                      <label className="absolute top-0 left-0 text-[10px] text-indigo-300 font-black uppercase tracking-wider">Date</label>
                      <input type="date" value={date} min={new Date().toISOString().split('T')[0]} onChange={e=>setDate(e.target.value)} required
                        className="w-full pt-4 text-white bg-transparent border-b border-white/20 outline-none text-sm font-medium focus:border-indigo-400 transition-colors" />
                    </div>
                    <div className="relative">
                      <label className="absolute top-0 left-0 text-[10px] text-indigo-300 font-black uppercase tracking-wider">Class</label>
                      <select value={cabin} onChange={e=>setCabin(e.target.value)}
                        className="w-full pt-4 text-white bg-transparent border-b border-white/20 outline-none text-sm font-medium focus:border-indigo-400 transition-colors">
                        <option value="economy" className="text-slate-900">Economy</option>
                        <option value="premium_economy" className="text-slate-900">Premium Economy</option>
                        <option value="business" className="text-slate-900">Business</option>
                        <option value="first" className="text-slate-900">First Class</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn-gradient w-full py-3 text-base rounded-2xl">Search Flights</button>
                </form>
              )}

              {activeTab === 'trains' && (
                <form onSubmit={handleTrain} className="hero-search p-5 max-w-3xl mx-auto mb-5">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    {[{label:'From',val:from,set:setFrom,ph:'Source city',id:'ht-from'},
                      {label:'To',  val:to,  set:setTo,  ph:'Destination',id:'ht-to'}].map(f=>(
                      <div key={f.label} className="relative">
                        <label className="absolute top-0 left-0 text-[10px] text-sky-300 font-black uppercase tracking-wider">{f.label}</label>
                        <input value={f.val} onChange={e=>f.set(e.target.value)} list={f.id} required
                          className="w-full pt-4 text-white bg-transparent border-b border-white/20 outline-none text-sm font-medium placeholder-white/30 focus:border-sky-400 transition-colors" placeholder={f.ph} />
                        <datalist id={f.id}>{CITIES.map(c=><option key={c} value={c}/>)}</datalist>
                      </div>
                    ))}
                    <div className="relative">
                      <label className="absolute top-0 left-0 text-[10px] text-sky-300 font-black uppercase tracking-wider">Date</label>
                      <input type="date" value={date} min={new Date().toISOString().split('T')[0]} onChange={e=>setDate(e.target.value)} required
                        className="w-full pt-4 text-white bg-transparent border-b border-white/20 outline-none text-sm font-medium focus:border-sky-400 transition-colors" />
                    </div>
                    <div className="relative">
                      <label className="absolute top-0 left-0 text-[10px] text-sky-300 font-black uppercase tracking-wider">Class</label>
                      <select value={tClass} onChange={e=>setTClass(e.target.value)}
                        className="w-full pt-4 text-white bg-transparent border-b border-white/20 outline-none text-sm font-medium focus:border-sky-400 transition-colors">
                        {[['SL','Sleeper'],['3A','AC 3-Tier'],['2A','AC 2-Tier'],['1A','AC First'],['CC','Chair Car'],['2S','2nd Sitting']].map(([v,l])=>(
                          <option key={v} value={v} className="text-slate-900">{l}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="w-full py-3 text-base rounded-2xl text-white font-bold"
                    style={{background:'linear-gradient(135deg,#0ea5e9,#0284c7)',boxShadow:'0 8px 24px rgba(14,165,233,0.4)'}}>
                    Search Trains
                  </button>
                </form>
              )}

            </motion.div>
          </AnimatePresence>

          {/* Popular chips */}
          <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.7,duration:0.5}}
            className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-slate-400 text-sm">Popular:</span>
            {activeTab === 'products'
              ? POPULAR_PRODUCTS.map(p => (
                  <button key={p} onClick={()=>navigate(`/results?q=${encodeURIComponent(p)}`)} className="store-pill text-xs">{p}</button>
                ))
              : POPULAR_ROUTES.filter(r=>r.type===activeTab).map((r,i) => (
                  <button key={i} onClick={()=>navigate(`/${r.type}?from=${r.from}&to=${r.to}&date=${tomorrow()}`)} className="store-pill text-xs">
                    {r.from} → {r.to}
                  </button>
                ))
            }
          </motion.div>
        </div>
      </section>

      {/* ─── STATS ────────────────────────────────────────── */}
      <section className="bg-white border-b border-slate-100 py-12 px-4">
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{once:true}}
          className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {STATS.map(s => (
            <motion.div key={s.label} variants={fadeUp} className="flex flex-col items-center">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${s.bg} flex items-center justify-center mb-3 shadow-md`}>
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={s.svgPath} />
                </svg>
              </div>
              <p className="text-3xl font-black text-slate-900">{s.value}</p>
              <p className="text-sm text-slate-500 font-medium mt-0.5">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ─── PRODUCT CATEGORIES ───────────────────────────── */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="text-center mb-10">
            <h2 className="text-3xl font-black text-slate-900 mb-2">
              Shop by <span className="gradient-text">Category</span>
            </h2>
            <p className="text-slate-400">Tap any category to compare prices instantly</p>
          </motion.div>
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{once:true}}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CATEGORIES.map(cat => (
              <motion.button key={cat.name} variants={fadeUp}
                whileHover={{y:-6, scale:1.03}} whileTap={{scale:0.97}}
                onClick={()=>navigate(`/results?q=${encodeURIComponent(cat.q)}`)}
                className="card-premium flex flex-col items-center py-7 px-4 cursor-pointer">
                <span className="text-4xl mb-3">{cat.emoji}</span>
                <span className="font-bold text-slate-800 text-sm">{cat.name}</span>
              </motion.button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── POPULAR TRAVEL ROUTES ────────────────────────── */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="text-center mb-10">
            <h2 className="text-3xl font-black text-slate-900 mb-2">
              Popular <span className="gradient-text">Travel Routes</span>
            </h2>
            <p className="text-slate-400">Find the best prices on these popular routes</p>
          </motion.div>
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{once:true}}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TRAVEL_ROUTES.map((r,i) => (
              <motion.button key={i} variants={fadeUp}
                whileHover={{y:-5,scale:1.02}} whileTap={{scale:0.98}}
                onClick={()=>navigate(`/${r.type}?from=${r.from}&to=${r.to}&date=${tomorrow()}`)}
                className="card-premium overflow-hidden group text-left">
                <div className={`h-1.5 bg-gradient-to-r ${r.bg}`} />
                <div className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wide mb-1">{r.type}</p>
                    <p className="font-black text-slate-900 text-lg">{r.from} → {r.to}</p>
                  </div>
                  <motion.div whileHover={{x:4}} className="text-slate-300 group-hover:text-indigo-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </motion.div>
                </div>
              </motion.button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────────── */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          <motion.h2 initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
            className="text-3xl font-black text-slate-900 text-center mb-12">
            How It Works
          </motion.h2>
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{once:true}}
            className="grid md:grid-cols-3 gap-8">
            {HOW_STEPS.map((step, i) => (
              <motion.div key={i} variants={fadeUp}
                whileHover={{y:-6}} className="card-premium p-8 text-center relative overflow-hidden group cursor-default">
                <div className="absolute top-4 right-4 text-7xl font-black text-slate-100 group-hover:text-indigo-50 transition-colors select-none">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 mx-auto"
                  style={{background:'linear-gradient(135deg,#4f46e5,#7c3aed)'}}>
                  <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d={step.svgPath} />
                  </svg>
                </div>
                <h3 className="font-bold text-lg text-slate-900 mb-2">{step.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── RECENT SEARCHES ──────────────────────────────── */}
      {history.length > 0 && (
        <section className="py-14 px-4 bg-white border-b border-slate-100">
          <div className="max-w-2xl mx-auto">
            <motion.div initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-black text-slate-900">Recent Searches</h2>
                <p className="text-sm text-slate-400 mt-0.5">
                  {user ? 'Synced across your devices' : 'Login to save across devices'}
                </p>
              </div>
              {!user && (
                <button onClick={() => setShowAuth(true)}
                  className="text-xs font-bold px-3.5 py-2 rounded-xl text-white"
                  style={{background:'linear-gradient(135deg,#4f46e5,#7c3aed)'}}>
                  Login
                </button>
              )}
            </motion.div>
            <SearchHistoryPanel />
          </div>
        </section>
      )}

      {/* ─── CTA ──────────────────────────────────────────── */}
      <section className="py-24 px-4 relative overflow-hidden"
        style={{background:'linear-gradient(135deg,#060b1a 0%,#0f172a 35%,#1a1040 70%,#0c1a40 100%)'}}>
        <div className="absolute inset-0 opacity-10" style={{backgroundImage:'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.08) 1px, transparent 0)', backgroundSize:'36px 36px'}} />
        <div className="relative max-w-3xl mx-auto text-center">
          <motion.h2 initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
            className="text-4xl md:text-5xl font-black text-white mb-5 leading-tight">
            Stop Overpaying.<br />
            <span className="gradient-text">Start Comparing.</span>
          </motion.h2>
          <motion.p initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true}} transition={{delay:0.2}}
            className="text-slate-300 text-lg mb-10">
            Products, flights, and trains — find the best deal every time.
          </motion.p>
          <motion.button whileHover={{scale:1.05,y:-3}} whileTap={{scale:0.97}}
            onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}
            className="btn-gradient px-12 py-4 text-lg rounded-2xl inline-block"
            style={{boxShadow:'0 12px 40px rgba(79,70,229,0.6)'}}>
            Compare Now — It's Free →
          </motion.button>
        </div>
      </section>

      {/* ─── FOOTER ───────────────────────────────────────── */}
      <footer className="bg-slate-950 text-slate-400 py-10 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <p className="font-black text-white text-xl mb-2">PriceWise</p>
          <p className="text-sm mb-1">We do not sell products or tickets. All prices are fetched in real-time from providers.</p>
          <p className="text-xs text-slate-600 mt-2">Prices are approximate — click through for the exact price at checkout.</p>
        </div>
      </footer>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
