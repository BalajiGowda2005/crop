import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

const FEATURES = [
  { icon:'🧬', title:'AI Crop Prediction', desc:'ML-powered recommendations using soil NPK, weather & location data' },
  { icon:'📈', title:'Market Intelligence', desc:'Live price trends, demand signals & profit forecasting' },
  { icon:'🗺️', title:'Land Use Mapping', desc:'Visualize crop suitability across your region interactively' },
  { icon:'☁️', title:'Weather Integration', desc:'Real-time weather data feeds into every recommendation' },
  { icon:'💰', title:'Profit Estimation', desc:'Know expected yield, revenue & fertilizer needs upfront' },
  { icon:'🤖', title:'AI Assistant', desc:'Ask anything about crop planning in your language' },
];

const STATS_DISPLAY = [
  { key:'total_recommendations', label:'Recommendations Made', icon:'🎯', suffix:'+' },
  { key:'total_farmers', label:'Farmers Served', icon:'👨‍🌾', suffix:'+' },
  { key:'avg_confidence', label:'Avg Accuracy', icon:'📊', suffix:'%' },
  { key:'active_regions', label:'Active Regions', icon:'📍', suffix:'' },
];

export default function Home() {
  const nav = useNavigate();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.stats().then(r => setStats(r.data)).catch(()=>{});
  }, []);

  return (
    <div>
      {/* Hero */}
      <div className="hero-gradient" style={{ padding:'80px 24px 100px', position:'relative', overflow:'hidden' }}>
        {/* Decorative circles */}
        <div style={{ position:'absolute', top:-80, right:-80, width:400, height:400,
                      borderRadius:'50%', background:'rgba(255,255,255,0.04)', pointerEvents:'none' }} />
        <div style={{ position:'absolute', bottom:-60, left:-40, width:300, height:300,
                      borderRadius:'50%', background:'rgba(255,255,255,0.04)', pointerEvents:'none' }} />

        <div style={{ maxWidth:900, margin:'0 auto', textAlign:'center', position:'relative' }}>
          <div className="animate-fade-up" style={{ display:'inline-flex', alignItems:'center', gap:8,
               background:'rgba(255,255,255,0.12)', borderRadius:30, padding:'6px 18px',
               color:'rgba(255,255,255,0.9)', fontSize:13, fontWeight:500, marginBottom:24 }}>
            <span>🌱</span> AI-Powered Agriculture Platform
          </div>

          <h1 className="animate-fade-up delay-100" style={{ fontFamily:'Playfair Display',
               color:'white', fontSize:'clamp(2.4rem,6vw,4rem)', fontWeight:900, lineHeight:1.15,
               marginBottom:20 }}>
            Grow Smarter,<br />
            <span style={{ color:'#86efac' }}>Harvest Better</span>
          </h1>

          <p className="animate-fade-up delay-200" style={{ color:'rgba(255,255,255,0.8)',
               fontSize:'clamp(1rem,2.5vw,1.2rem)', maxWidth:600, margin:'0 auto 40px', lineHeight:1.7 }}>
            Data-driven crop planning using AI analysis of soil nutrients,
            weather patterns & market demand — made for Indian farmers.
          </p>

          <div className="animate-fade-up delay-300" style={{ display:'flex', gap:14, justifyContent:'center', flexWrap:'wrap' }}>
            <button className="btn-primary" style={{ fontSize:16, padding:'14px 32px' }}
                    onClick={() => nav('/recommend')}>
              🚀 Get Crop Recommendations
            </button>
            <button className="btn-secondary" style={{ fontSize:16, padding:'14px 32px' }}
                    onClick={() => nav('/dashboard')}>
              📊 View Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ background:'white', padding:'32px 24px' }}>
        <div style={{ maxWidth:1100, margin:'0 auto', display:'grid',
                      gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:20 }}>
          {STATS_DISPLAY.map((s,i) => (
            <div key={s.key} className="stat-card animate-fade-up" style={{ animationDelay:`${i*0.1}s`, textAlign:'center' }}>
              <div style={{ fontSize:32, marginBottom:8 }}>{s.icon}</div>
              <div style={{ fontSize:28, fontWeight:700, color:'#16a34a' }}>
                {stats ? (stats[s.key] || 0) : '—'}{s.suffix}
              </div>
              <div style={{ fontSize:13, color:'#64748b', fontWeight:500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div style={{ padding:'60px 24px', background:'#f8fef9' }}>
        <div style={{ maxWidth:1100, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:48 }}>
            <h2 style={{ fontSize:'clamp(1.8rem,4vw,2.6rem)', color:'#0f4c1e', marginBottom:12 }}>
              Everything You Need to Farm Smarter
            </h2>
            <p style={{ color:'#64748b', fontSize:16, maxWidth:520, margin:'0 auto' }}>
              Combining scientific data with AI to give you actionable, location-specific crop insights
            </p>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:24 }}>
            {FEATURES.map((f,i) => (
              <div key={f.title} className="card animate-fade-up" style={{ padding:28, animationDelay:`${i*0.1}s` }}>
                <div style={{ fontSize:40, marginBottom:14 }}>{f.icon}</div>
                <h3 style={{ fontSize:18, color:'#0f4c1e', marginBottom:8, fontFamily:'Playfair Display' }}>
                  {f.title}
                </h3>
                <p style={{ color:'#64748b', fontSize:14, lineHeight:1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ padding:'60px 24px', background:'linear-gradient(135deg,#0f4c1e,#166534)', textAlign:'center' }}>
        <h2 style={{ fontFamily:'Playfair Display', color:'white', fontSize:'clamp(1.6rem,4vw,2.4rem)', marginBottom:16 }}>
          Ready to Optimize Your Farm?
        </h2>
        <p style={{ color:'rgba(255,255,255,0.8)', marginBottom:32, fontSize:16 }}>
          Enter your soil data and get AI-powered crop recommendations in seconds.
        </p>
        <button className="btn-primary" style={{ fontSize:18, padding:'16px 40px',
                background:'linear-gradient(135deg,#22c55e,#16a34a)' }}
                onClick={() => nav('/recommend')}>
          Start Free Crop Analysis →
        </button>
      </div>

      {/* Footer */}
      <footer style={{ background:'#0f4c1e', color:'rgba(255,255,255,0.6)', padding:'24px', textAlign:'center', fontSize:13 }}>
        © 2025 CropSmart Platform — Built for Indian Farmers 🇮🇳
      </footer>
    </div>
  );
}
