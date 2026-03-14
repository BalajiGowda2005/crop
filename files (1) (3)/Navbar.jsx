import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const LANGS = { EN:'English', HI:'हिन्दी', KN:'ಕನ್ನಡ', TE:'తెలుగు', TA:'தமிழ்', PA:'ਪੰਜਾਬੀ' };

const NAV = [
  { path:'/', label:'Home' },
  { path:'/dashboard', label:'Dashboard' },
  { path:'/recommend', label:'Crop AI' },
  { path:'/market', label:'Market' },
  { path:'/map', label:'Land Map' },
  { path:'/assistant', label:'AI Chat' },
  { path:'/admin', label:'Admin' },
];

export default function Navbar({ lang, setLang }) {
  const nav = useNavigate();
  const loc = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav style={{ background:'linear-gradient(135deg,#0f4c1e,#16a34a)', position:'sticky', top:0, zIndex:1000 }}
         className="shadow-lg">
      <div style={{ maxWidth:1280, margin:'0 auto', padding:'0 16px' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', height:60 }}>

          {/* Logo */}
          <div style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }}
               onClick={() => nav('/')}>
            <div style={{ width:36, height:36, background:'rgba(255,255,255,0.2)', borderRadius:10,
                          display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>
              🌱
            </div>
            <div>
              <div style={{ fontFamily:'Playfair Display', color:'white', fontWeight:900, fontSize:16, lineHeight:1 }}>
                CropSmart
              </div>
              <div style={{ color:'rgba(255,255,255,0.7)', fontSize:10, fontWeight:300 }}>
                AI Crop Planning
              </div>
            </div>
          </div>

          {/* Desktop Nav */}
          <div style={{ display:'flex', alignItems:'center', gap:4 }} className="hidden-mobile">
            {NAV.map(n => (
              <button key={n.path} className={`nav-link ${loc.pathname===n.path?'active':''}`}
                      style={{ color:'rgba(255,255,255,0.85)', background:'none', border:'none' }}
                      onClick={() => nav(n.path)}>
                {n.label}
              </button>
            ))}
          </div>

          {/* Lang + Menu */}
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <select value={lang} onChange={e=>setLang(e.target.value)}
                    style={{ background:'rgba(255,255,255,0.15)', color:'white', border:'1px solid rgba(255,255,255,0.3)',
                             borderRadius:8, padding:'4px 8px', fontSize:12, cursor:'pointer' }}>
              {Object.entries(LANGS).map(([k,v])=>(
                <option key={k} value={k} style={{ color:'#1a2e1a', background:'white' }}>{v}</option>
              ))}
            </select>
            <button style={{ background:'rgba(255,255,255,0.15)', border:'none', color:'white',
                             borderRadius:8, padding:'6px 10px', cursor:'pointer', fontSize:18 }}
                    onClick={()=>setMenuOpen(!menuOpen)}>
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div style={{ paddingBottom:12, display:'flex', flexDirection:'column', gap:4 }}>
            {NAV.map(n => (
              <button key={n.path} className="nav-link"
                      style={{ color:'rgba(255,255,255,0.9)', background:'none', border:'none', textAlign:'left' }}
                      onClick={() => { nav(n.path); setMenuOpen(false); }}>
                {n.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
