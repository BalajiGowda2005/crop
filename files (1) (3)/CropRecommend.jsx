import React, { useState, useEffect } from 'react';
import { api, SEASONS, MONTHS, SOIL_TYPES, REGIONS, CROP_ICONS, formatINR } from '../utils/api';

const INIT = {
  nitrogen:80, phosphorus:40, potassium:40,
  temperature:28, humidity:65, rainfall:100,
  season:'Kharif', month:'June', soil_type:'Alluvial',
  location:'Karnataka', land_size:1.0
};

function Slider({ label, name, min, max, unit, value, onChange }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div style={{ marginBottom:20 }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
        <label style={{ fontWeight:600, fontSize:13, color:'#374151' }}>{label}</label>
        <span style={{ background:'#dcfce7', color:'#16a34a', borderRadius:8, padding:'2px 8px',
                       fontSize:13, fontWeight:600 }}>{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} value={value}
             onChange={e => onChange(name, Number(e.target.value))}
             style={{ width:'100%', accentColor:'#16a34a' }} />
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'#94a3b8', marginTop:2 }}>
        <span>{min}{unit}</span><span>{max}{unit}</span>
      </div>
    </div>
  );
}

function CropCard({ rec, rank }) {
  const conf = rec.confidence;
  const confColor = conf >= 75 ? '#16a34a' : conf >= 50 ? '#f59e0b' : '#ef4444';
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="card" style={{ padding:22, border: rank===0 ? '2px solid #16a34a' : '1px solid #e2e8f0' }}>
      {rank === 0 && (
        <div style={{ background:'#16a34a', color:'white', borderRadius:20, padding:'3px 12px',
                      fontSize:11, fontWeight:700, display:'inline-block', marginBottom:10 }}>
          ⭐ TOP RECOMMENDATION
        </div>
      )}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ fontSize:36 }}>{CROP_ICONS[rec.crop] || '🌿'}</div>
          <div>
            <h3 style={{ fontFamily:'Playfair Display', fontSize:20, color:'#0f4c1e' }}>{rec.crop}</h3>
            <span style={{ background:'#f0fdf4', color:'#16a34a', borderRadius:6, padding:'2px 8px', fontSize:12 }}>
              {rec.season}
            </span>
          </div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:26, fontWeight:700, color:confColor }}>{conf}%</div>
          <div style={{ fontSize:11, color:'#94a3b8' }}>AI Score</div>
        </div>
      </div>

      <div style={{ margin:'14px 0 6px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'#94a3b8', marginBottom:4 }}>
          <span>Suitability</span><span>{conf}%</span>
        </div>
        <div style={{ height:8, background:'#f0fdf4', borderRadius:4 }}>
          <div style={{ height:'100%', borderRadius:4, background:`linear-gradient(90deg,${confColor},${confColor}88)`,
                        width:`${conf}%`, transition:'width 0.8s ease' }} />
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:14 }}>
        {[
          { icon:'🌾', label:'Yield Est.', value:`${rec.yield_est} qtl` },
          { icon:'💰', label:'Est. Profit', value:`₹${rec.profit_est}K` },
          { icon:'💧', label:'Water Need', value:`${rec.water_req}mm` },
          { icon:'📦', label:'Market Price', value:`₹${rec.market_price}/qtl` },
        ].map(m => (
          <div key={m.label} style={{ background:'#f8fef9', borderRadius:10, padding:'10px 12px' }}>
            <div style={{ fontSize:16, marginBottom:2 }}>{m.icon}</div>
            <div style={{ fontWeight:700, fontSize:14, color:'#0f4c1e' }}>{m.value}</div>
            <div style={{ fontSize:11, color:'#94a3b8' }}>{m.label}</div>
          </div>
        ))}
      </div>

      {/* Demand Badge */}
      <div style={{ display:'flex', gap:8, marginTop:12, alignItems:'center' }}>
        <span className={`badge ${rec.demand==='High'?'badge-green':rec.demand==='Medium'?'badge-amber':'badge-red'}`}>
          {rec.demand} Demand
        </span>
        <span className={`badge ${rec.trend==='up'?'badge-green':rec.trend==='down'?'badge-red':'badge-blue'}`}>
          {rec.trend==='up'?'↑':rec.trend==='down'?'↓':'→'} Trend
        </span>
      </div>

      <button onClick={() => setExpanded(!expanded)}
              style={{ width:'100%', marginTop:12, background:'none', border:'1px solid #e2e8f0',
                       borderRadius:8, padding:'8px', cursor:'pointer', color:'#64748b', fontSize:13 }}>
        {expanded ? '▲ Hide' : '▼ Fertilizer Details'}
      </button>
      {expanded && (
        <div style={{ marginTop:10, background:'#fef3c7', borderRadius:10, padding:12,
                      fontSize:13, color:'#92400e' }}>
          🌿 <strong>Fertilizer:</strong> {rec.fertilizer}
        </div>
      )}
    </div>
  );
}

export default function CropRecommend() {
  const [form, setForm] = useState(INIT);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [weather, setWeather] = useState(null);

  const handleChange = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const fetchWeather = async () => {
    const loc = form.location.toLowerCase().replace(' ','_');
    try {
      const r = await api.weather(loc);
      setWeather(r.data);
      setForm(f => ({
        ...f,
        temperature: r.data.temp,
        humidity: r.data.humidity,
        rainfall: r.data.rainfall
      }));
    } catch(e) {}
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const r = await api.recommend(form);
      setResults(r.data);
    } catch(e) { alert('Backend not connected. Run: python app.py'); }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth:1200, margin:'0 auto', padding:'32px 20px' }}>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontSize:'clamp(1.6rem,4vw,2.2rem)', color:'#0f4c1e', marginBottom:6 }}>
          🧬 AI Crop Recommendation
        </h1>
        <p style={{ color:'#64748b' }}>Enter your land & soil parameters to get personalized crop suggestions</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'380px 1fr', gap:28, alignItems:'start' }}>

        {/* Form Panel */}
        <div className="card" style={{ padding:28 }}>
          <h3 style={{ fontFamily:'Playfair Display', color:'#0f4c1e', marginBottom:20, fontSize:18 }}>
            📋 Land Parameters
          </h3>

          {/* Location + Season */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:20 }}>
            <div>
              <label style={{ fontWeight:600, fontSize:13, color:'#374151', display:'block', marginBottom:5 }}>Region</label>
              <select className="input-field" value={form.location}
                      onChange={e=>handleChange('location',e.target.value)}>
                {['Karnataka','Punjab','Maharashtra','Tamil Nadu','Rajasthan','West Bengal','Uttar Pradesh','Gujarat']
                  .map(r=><option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontWeight:600, fontSize:13, color:'#374151', display:'block', marginBottom:5 }}>Soil Type</label>
              <select className="input-field" value={form.soil_type}
                      onChange={e=>handleChange('soil_type',e.target.value)}>
                {SOIL_TYPES.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:20 }}>
            <div>
              <label style={{ fontWeight:600, fontSize:13, color:'#374151', display:'block', marginBottom:5 }}>Season</label>
              <select className="input-field" value={form.season}
                      onChange={e=>handleChange('season',e.target.value)}>
                {SEASONS.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontWeight:600, fontSize:13, color:'#374151', display:'block', marginBottom:5 }}>Month</label>
              <select className="input-field" value={form.month}
                      onChange={e=>handleChange('month',e.target.value)}>
                {MONTHS.map(m=><option key={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div style={{ marginBottom:20 }}>
            <label style={{ fontWeight:600, fontSize:13, color:'#374151', display:'block', marginBottom:5 }}>
              Land Size (acres)
            </label>
            <input type="number" className="input-field" min={0.1} max={1000} step={0.1}
                   value={form.land_size} onChange={e=>handleChange('land_size',parseFloat(e.target.value))} />
          </div>

          {/* Auto-fill weather */}
          <button onClick={fetchWeather} className="btn-secondary" style={{ width:'100%', marginBottom:20, fontSize:13 }}>
            ☁️ Auto-fill Weather Data
          </button>

          <hr style={{ borderColor:'#e2e8f0', marginBottom:20 }} />
          <p style={{ fontWeight:700, fontSize:13, color:'#374151', marginBottom:12 }}>
            🧪 Soil Nutrients (kg/ha)
          </p>
          <Slider label="Nitrogen (N)" name="nitrogen" min={0} max={200} unit=" kg/ha" value={form.nitrogen} onChange={handleChange} />
          <Slider label="Phosphorus (P)" name="phosphorus" min={0} max={150} unit=" kg/ha" value={form.phosphorus} onChange={handleChange} />
          <Slider label="Potassium (K)" name="potassium" min={0} max={200} unit=" kg/ha" value={form.potassium} onChange={handleChange} />

          <hr style={{ borderColor:'#e2e8f0', marginBottom:20, marginTop:4 }} />
          <p style={{ fontWeight:700, fontSize:13, color:'#374151', marginBottom:12 }}>
            🌤️ Weather Conditions
          </p>
          <Slider label="Temperature" name="temperature" min={5} max={50} unit="°C" value={form.temperature} onChange={handleChange} />
          <Slider label="Humidity" name="humidity" min={10} max={100} unit="%" value={form.humidity} onChange={handleChange} />
          <Slider label="Rainfall" name="rainfall" min={0} max={400} unit=" mm" value={form.rainfall} onChange={handleChange} />

          <button className="btn-primary" style={{ width:'100%', fontSize:16, padding:'14px', marginTop:8 }}
                  onClick={handleSubmit} disabled={loading}>
            {loading ? '⏳ Analyzing...' : '🚀 Get AI Recommendations'}
          </button>
        </div>

        {/* Results Panel */}
        <div>
          {!results && !loading && (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
                          height:400, color:'#94a3b8', textAlign:'center' }}>
              <div style={{ fontSize:72, marginBottom:16 }}>🌾</div>
              <h3 style={{ fontFamily:'Playfair Display', color:'#64748b', marginBottom:8 }}>
                Ready for Analysis
              </h3>
              <p style={{ fontSize:14 }}>Fill in your land parameters and click<br />"Get AI Recommendations"</p>
            </div>
          )}
          {loading && (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
                          height:400, gap:20 }}>
              <div style={{ width:60, height:60, border:'4px solid #dcfce7', borderTopColor:'#16a34a',
                            borderRadius:'50%', animation:'spin-slow 1s linear infinite' }} />
              <p style={{ color:'#16a34a', fontWeight:600 }}>AI is analyzing your soil profile...</p>
            </div>
          )}
          {results && !loading && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                <h3 style={{ fontFamily:'Playfair Display', fontSize:20, color:'#0f4c1e' }}>
                  {results.recommendations.length} Crops Recommended
                </h3>
                <span style={{ color:'#64748b', fontSize:13 }}>
                  Sorted by AI suitability score
                </span>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:18 }}>
                {results.recommendations.map((r,i) => (
                  <CropCard key={r.crop} rec={r} rank={i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
