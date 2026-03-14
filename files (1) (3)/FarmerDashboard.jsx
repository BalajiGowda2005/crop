import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, REGIONS, SOIL_TYPES, SEASONS, MONTHS, formatINR } from '../utils/api';

export default function FarmerDashboard() {
  const nav = useNavigate();
  const [weather, setWeather] = useState(null);
  const [region, setRegion] = useState('Karnataka');
  const [stats, setStats] = useState(null);
  const [recentRec, setRecentRec] = useState(null);

  useEffect(() => {
    const loc = region.toLowerCase().replace(' ','_');
    api.weather(loc).then(r => setWeather(r.data)).catch(()=>{});
    api.stats().then(r => setStats(r.data)).catch(()=>{});
  }, [region]);

  const QUICK_METRICS = [
    { label:'Active Recommendations', value: stats?.total_recommendations ?? '—', icon:'🎯', color:'#16a34a' },
    { label:'Registered Farmers', value: stats?.total_farmers ?? '—', icon:'👨‍🌾', color:'#0ea5e9' },
    { label:'Avg AI Accuracy', value: stats ? `${stats.avg_confidence}%` : '—', icon:'📊', color:'#f59e0b' },
    { label:'Regions Covered', value: stats?.active_regions ?? '—', icon:'🗺️', color:'#8b5cf6' },
  ];

  return (
    <div style={{ maxWidth:1200, margin:'0 auto', padding:'32px 20px' }}>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start',
                    flexWrap:'wrap', gap:16, marginBottom:32 }}>
        <div>
          <h1 style={{ fontSize:'clamp(1.6rem,4vw,2.2rem)', color:'#0f4c1e', marginBottom:6 }}>
            Farmer Dashboard
          </h1>
          <p style={{ color:'#64748b' }}>Welcome back — here's your farm intelligence overview</p>
        </div>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          <select className="input-field" style={{ width:'auto' }}
                  value={region} onChange={e=>setRegion(e.target.value)}>
            {REGIONS.map(r=><option key={r}>{r}</option>)}
          </select>
          <button className="btn-primary" onClick={()=>nav('/recommend')}>
            + New Recommendation
          </button>
        </div>
      </div>

      {/* Quick Metrics */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',
                    gap:16, marginBottom:28 }}>
        {QUICK_METRICS.map((m,i) => (
          <div key={m.label} className="stat-card animate-fade-up" style={{ animationDelay:`${i*0.08}s` }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <div>
                <div style={{ fontSize:28, fontWeight:700, color:m.color }}>{m.value}</div>
                <div style={{ fontSize:12, color:'#94a3b8', marginTop:4 }}>{m.label}</div>
              </div>
              <div style={{ fontSize:28 }}>{m.icon}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:24, alignItems:'start' }}>

        {/* Left column */}
        <div style={{ display:'flex', flexDirection:'column', gap:24 }}>

          {/* Weather Card */}
          <div className="card" style={{ padding:24, background:'linear-gradient(135deg,#0ea5e9,#0284c7)', color:'white' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <h3 style={{ fontFamily:'Playfair Display', fontSize:18 }}>☁️ Live Weather — {region}</h3>
              <span style={{ fontSize:11, opacity:0.8 }}>Auto-updated</span>
            </div>
            {weather ? (
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
                {[
                  { label:'Temperature', value:`${weather.temp}°C`, icon:'🌡️' },
                  { label:'Humidity', value:`${weather.humidity}%`, icon:'💧' },
                  { label:'Rainfall', value:`${weather.rainfall}mm`, icon:'🌧️' },
                  { label:'Condition', value:weather.condition, icon:'☀️' },
                ].map(w => (
                  <div key={w.label} style={{ background:'rgba(255,255,255,0.15)', borderRadius:10, padding:14, textAlign:'center' }}>
                    <div style={{ fontSize:22, marginBottom:4 }}>{w.icon}</div>
                    <div style={{ fontWeight:700, fontSize:18 }}>{w.value}</div>
                    <div style={{ fontSize:11, opacity:0.8 }}>{w.label}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ height:80, display:'flex', alignItems:'center', justifyContent:'center', opacity:0.7 }}>
                Loading weather...
              </div>
            )}
          </div>

          {/* Top Crops from Stats */}
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ fontFamily:'Playfair Display', fontSize:18, color:'#0f4c1e', marginBottom:16 }}>
              📊 Most Recommended Crops
            </h3>
            {stats?.top_crops?.length ? (
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {stats.top_crops.map((c,i) => (
                  <div key={c.crop} style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:28, height:28, borderRadius:'50%', background:'#dcfce7',
                                  display:'flex', alignItems:'center', justifyContent:'center',
                                  fontWeight:700, color:'#16a34a', fontSize:13 }}>
                      {i+1}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                        <span style={{ fontWeight:600, color:'#1a2e1a' }}>{c.crop}</span>
                        <span style={{ fontSize:12, color:'#64748b' }}>{c.count} times</span>
                      </div>
                      <div style={{ height:6, background:'#f0fdf4', borderRadius:3 }}>
                        <div className="confidence-bar"
                             style={{ width:`${Math.min(100,(c.count/Math.max(...stats.top_crops.map(x=>x.count)))*100)}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color:'#94a3b8', fontSize:14 }}>No data yet — run your first recommendation!</p>
            )}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

          {/* Quick Start */}
          <div className="card" style={{ padding:24, background:'linear-gradient(135deg,#0f4c1e,#16a34a)', color:'white' }}>
            <h3 style={{ fontFamily:'Playfair Display', marginBottom:12 }}>🚀 Quick Actions</h3>
            {[
              { label:'Get Crop Recommendation', path:'/recommend', icon:'🧬' },
              { label:'View Market Prices', path:'/market', icon:'📈' },
              { label:'Land Suitability Map', path:'/map', icon:'🗺️' },
              { label:'Ask AI Assistant', path:'/assistant', icon:'🤖' },
            ].map(a => (
              <button key={a.path}
                      style={{ width:'100%', background:'rgba(255,255,255,0.12)', border:'none',
                               color:'white', borderRadius:10, padding:'10px 14px', marginBottom:8,
                               display:'flex', alignItems:'center', gap:10, cursor:'pointer',
                               fontSize:14, fontWeight:500, textAlign:'left', transition:'background 0.2s' }}
                      onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.22)'}
                      onMouseOut={e=>e.currentTarget.style.background='rgba(255,255,255,0.12)'}
                      onClick={()=>nav(a.path)}>
                <span>{a.icon}</span> {a.label}
              </button>
            ))}
          </div>

          {/* Season Guide */}
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ fontFamily:'Playfair Display', fontSize:16, color:'#0f4c1e', marginBottom:14 }}>
              📅 Season Guide
            </h3>
            {[
              { season:'Kharif', months:'Jun–Oct', crops:'Rice, Maize, Cotton', color:'#22c55e' },
              { season:'Rabi', months:'Oct–Mar', crops:'Wheat, Mustard, Chickpea', color:'#f59e0b' },
              { season:'Zaid', months:'Mar–Jun', crops:'Maize, Tomato, Onion', color:'#f97316' },
            ].map(s => (
              <div key={s.season} style={{ display:'flex', gap:12, marginBottom:14, alignItems:'flex-start' }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:s.color,
                              marginTop:5, flexShrink:0 }} />
                <div>
                  <div style={{ fontWeight:600, color:'#1a2e1a', fontSize:14 }}>
                    {s.season} <span style={{ color:'#94a3b8', fontWeight:400, fontSize:12 }}>({s.months})</span>
                  </div>
                  <div style={{ fontSize:12, color:'#64748b' }}>{s.crops}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
