import React, { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { api, CROP_ICONS } from '../utils/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

export default function MarketAnalysis() {
  const [market, setMarket] = useState([]);
  const [selected, setSelected] = useState('Rice');
  const [history, setHistory] = useState(null);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.market().then(r => { setMarket(r.data.market_data); setLoading(false); }).catch(()=>{});
  }, []);

  useEffect(() => {
    if (!selected) return;
    api.marketHistory(selected).then(r => setHistory(r.data)).catch(()=>{});
  }, [selected]);

  const filtered = market.filter(m => filter === 'All' || m.demand === filter);

  const chartData = history ? {
    labels: history.history.map(h => h.month),
    datasets: [{
      label: `${selected} Price (₹/qtl)`,
      data: history.history.map(h => h.price),
      fill: true,
      backgroundColor: 'rgba(22,163,74,0.08)',
      borderColor: '#16a34a',
      borderWidth: 2.5,
      pointBackgroundColor: '#16a34a',
      pointRadius: 4,
      tension: 0.4,
    }]
  } : null;

  const barData = {
    labels: market.slice(0,10).map(m => m.crop),
    datasets: [{
      label: 'Market Price (₹/qtl)',
      data: market.slice(0,10).map(m => m.price),
      backgroundColor: market.slice(0,10).map(m =>
        m.demand==='High'?'rgba(22,163,74,0.7)':m.demand==='Medium'?'rgba(245,158,11,0.7)':'rgba(239,68,68,0.7)'
      ),
      borderRadius: 8,
    }]
  };

  const chartOpts = { responsive:true, plugins:{legend:{display:false}},
    scales:{ x:{grid:{display:false}}, y:{grid:{color:'#f0fdf4'}} } };

  return (
    <div style={{ maxWidth:1200, margin:'0 auto', padding:'32px 20px' }}>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontSize:'clamp(1.6rem,4vw,2.2rem)', color:'#0f4c1e', marginBottom:6 }}>
          📈 Market Analysis
        </h1>
        <p style={{ color:'#64748b' }}>Live crop prices, demand signals & profit opportunities</p>
      </div>

      {/* Summary row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:14, marginBottom:28 }}>
        {[
          { label:'High Demand Crops', value:market.filter(m=>m.demand==='High').length, color:'#16a34a', icon:'🔥' },
          { label:'Price Rising', value:market.filter(m=>m.trend==='up').length, color:'#0ea5e9', icon:'📈' },
          { label:'Price Falling', value:market.filter(m=>m.trend==='down').length, color:'#ef4444', icon:'📉' },
          { label:'Stable Prices', value:market.filter(m=>m.trend==='stable').length, color:'#f59e0b', icon:'➡️' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ fontSize:24, marginBottom:4 }}>{s.icon}</div>
            <div style={{ fontSize:26, fontWeight:700, color:s.color }}>{s.value}</div>
            <div style={{ fontSize:12, color:'#94a3b8' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 380px', gap:24, alignItems:'start' }}>

        {/* Left: Price History + Bar Chart */}
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

          {/* Price History */}
          <div className="card" style={{ padding:24 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
              <h3 style={{ fontFamily:'Playfair Display', fontSize:18, color:'#0f4c1e' }}>
                {CROP_ICONS[selected]||'🌿'} {selected} — 12-Month Price Trend
              </h3>
            </div>
            {chartData ? (
              <Line data={chartData} options={chartOpts} />
            ) : (
              <div className="shimmer" style={{ height:220 }} />
            )}
          </div>

          {/* Bar chart top 10 */}
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ fontFamily:'Playfair Display', fontSize:18, color:'#0f4c1e', marginBottom:18 }}>
              Top 10 Crops by Market Price
            </h3>
            {market.length > 0 ? (
              <Bar data={barData} options={chartOpts} />
            ) : (
              <div className="shimmer" style={{ height:200 }} />
            )}
          </div>
        </div>

        {/* Right: Crop Price Table */}
        <div className="card" style={{ padding:24 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <h3 style={{ fontFamily:'Playfair Display', fontSize:16, color:'#0f4c1e' }}>All Crops</h3>
            <select style={{ fontSize:12, padding:'4px 8px', border:'1px solid #e2e8f0', borderRadius:8 }}
                    value={filter} onChange={e=>setFilter(e.target.value)}>
              {['All','High','Medium','Low'].map(f=><option key={f}>{f}</option>)}
            </select>
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:8, maxHeight:520, overflowY:'auto' }}>
            {filtered.map(m => (
              <div key={m.crop}
                   onClick={()=>setSelected(m.crop)}
                   style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                            padding:'10px 12px', borderRadius:10, cursor:'pointer',
                            background: selected===m.crop ? '#f0fdf4' : '#fafafa',
                            border: selected===m.crop ? '2px solid #16a34a' : '1px solid #f0f0f0',
                            transition:'all 0.15s' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <span style={{ fontSize:20 }}>{CROP_ICONS[m.crop]||'🌿'}</span>
                  <div>
                    <div style={{ fontWeight:600, fontSize:14, color:'#1a2e1a' }}>{m.crop}</div>
                    <span className={`badge ${m.demand==='High'?'badge-green':m.demand==='Medium'?'badge-amber':'badge-red'}`}
                          style={{ fontSize:10 }}>
                      {m.demand}
                    </span>
                  </div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontWeight:700, color:'#0f4c1e', fontSize:15 }}>₹{m.price.toLocaleString()}</div>
                  <div style={{ fontSize:12, color: m.trend==='up'?'#16a34a':m.trend==='down'?'#ef4444':'#64748b' }}>
                    {m.trend==='up'?'↑ Rising':m.trend==='down'?'↓ Falling':'→ Stable'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
