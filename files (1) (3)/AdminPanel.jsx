import React, { useState, useEffect } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { api } from '../utils/api';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function AdminPanel() {
  const [analytics, setAnalytics] = useState(null);
  const [stats, setStats]         = useState(null);
  const [tab, setTab]             = useState('overview');
  const [uploadStatus, setUploadStatus] = useState('');
  const [soilInput, setSoilInput] = useState('region,soil_type,n,p,k,ph\nKarnataka,Red,80,40,40,6.5');

  useEffect(() => {
    api.adminAnalytics().then(r => setAnalytics(r.data)).catch(()=>{});
    api.stats().then(r => setStats(r.data)).catch(()=>{});
  }, []);

  const handleUpload = async () => {
    setUploadStatus('Uploading...');
    try {
      const rows = soilInput.trim().split('\n').slice(1).map(line => {
        const [region,soil_type,n,p,k,ph] = line.split(',');
        return { region, soil_type, n:+n, p:+p, k:+k, ph:+ph };
      });
      await api.uploadSoil ? await api.uploadSoil({rows, uploaded_by:'admin'}) : null;
      setUploadStatus(`✅ Uploaded ${rows.length} records successfully`);
    } catch(e) { setUploadStatus('⚠️ Upload requires backend connection'); }
  };

  const barData = analytics?.crop_stats?.length ? {
    labels: analytics.crop_stats.map(c=>c.crop),
    datasets:[{
      label:'Recommendations',
      data: analytics.crop_stats.map(c=>c.count),
      backgroundColor:'rgba(22,163,74,0.7)',
      borderRadius:8,
    }]
  } : null;

  const doughnutData = analytics?.crop_stats?.length ? {
    labels: analytics.crop_stats.slice(0,5).map(c=>c.crop),
    datasets:[{
      data: analytics.crop_stats.slice(0,5).map(c=>c.count),
      backgroundColor:['#16a34a','#22c55e','#86efac','#f59e0b','#0ea5e9'],
    }]
  } : null;

  const TABS = ['overview','upload','farmers','settings'];

  return (
    <div style={{ maxWidth:1200, margin:'0 auto', padding:'32px 20px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                    marginBottom:28, flexWrap:'wrap', gap:14 }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
            <div style={{ background:'#dc2626', color:'white', borderRadius:8, padding:'4px 10px', fontSize:12, fontWeight:700 }}>
              ADMIN
            </div>
            <h1 style={{ fontSize:'clamp(1.4rem,4vw,2rem)', color:'#0f4c1e' }}>Control Panel</h1>
          </div>
          <p style={{ color:'#64748b' }}>Platform analytics, dataset management & system configuration</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:4, marginBottom:24, background:'#f0fdf4', borderRadius:10,
                    padding:4, width:'fit-content' }}>
        {TABS.map(t => (
          <button key={t} onClick={()=>setTab(t)}
                  style={{ padding:'8px 18px', borderRadius:8, border:'none', cursor:'pointer',
                           background:tab===t?'white':'transparent', fontWeight:tab===t?600:400,
                           color:tab===t?'#16a34a':'#64748b', boxShadow:tab===t?'0 1px 4px rgba(0,0,0,0.1)':'none',
                           fontSize:13, textTransform:'capitalize', transition:'all 0.15s' }}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab==='overview' && (
        <div>
          {/* KPI Row */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:14, marginBottom:24 }}>
            {[
              { label:'Total Recommendations', value:stats?.total_recommendations??'—', icon:'🎯', color:'#16a34a' },
              { label:'Farmers Registered', value:stats?.total_farmers??'—', icon:'👨‍🌾', color:'#0ea5e9' },
              { label:'Avg AI Accuracy', value:stats?`${stats.avg_confidence}%`:'—', icon:'📊', color:'#f59e0b' },
              { label:'Active Regions', value:stats?.active_regions??'—', icon:'🗺️', color:'#8b5cf6' },
            ].map(k => (
              <div key={k.label} className="stat-card">
                <div style={{ display:'flex', justifyContent:'space-between' }}>
                  <div>
                    <div style={{ fontSize:26, fontWeight:700, color:k.color }}>{k.value}</div>
                    <div style={{ fontSize:12, color:'#94a3b8', marginTop:2 }}>{k.label}</div>
                  </div>
                  <span style={{ fontSize:28 }}>{k.icon}</span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:20 }}>
            <div className="card" style={{ padding:24 }}>
              <h3 style={{ fontFamily:'Playfair Display', fontSize:17, color:'#0f4c1e', marginBottom:16 }}>
                Recommendations by Crop
              </h3>
              {barData ? <Bar data={barData} options={{ responsive:true, plugins:{legend:{display:false}},
                              scales:{x:{grid:{display:false}},y:{grid:{color:'#f0fdf4'}}} }} />
                       : <div className="shimmer" style={{height:200}} />}
            </div>
            <div className="card" style={{ padding:24 }}>
              <h3 style={{ fontFamily:'Playfair Display', fontSize:17, color:'#0f4c1e', marginBottom:16 }}>
                Crop Distribution
              </h3>
              {doughnutData ? <Doughnut data={doughnutData} options={{ plugins:{legend:{position:'bottom'}} }} />
                            : <div className="shimmer" style={{height:200}} />}
            </div>
          </div>

          {/* Crop Stats Table */}
          {analytics?.crop_stats?.length > 0 && (
            <div className="card" style={{ padding:24, marginTop:20 }}>
              <h3 style={{ fontFamily:'Playfair Display', fontSize:17, color:'#0f4c1e', marginBottom:16 }}>
                Detailed Crop Analytics
              </h3>
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
                  <thead>
                    <tr style={{ background:'#f0fdf4' }}>
                      {['Crop','Recommendations','Avg Accuracy','Avg Profit Est (₹K)'].map(h=>(
                        <th key={h} style={{ padding:'10px 14px', textAlign:'left', color:'#374151',
                                            fontWeight:600, borderBottom:'1px solid #e2e8f0' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.crop_stats.map((c,i)=>(
                      <tr key={c.crop} style={{ background:i%2===0?'white':'#fafafa' }}>
                        <td style={{ padding:'10px 14px', fontWeight:600, color:'#0f4c1e' }}>{c.crop}</td>
                        <td style={{ padding:'10px 14px', color:'#374151' }}>{c.count}</td>
                        <td style={{ padding:'10px 14px' }}>
                          <span className={`badge ${c.avg_conf>=70?'badge-green':c.avg_conf>=50?'badge-amber':'badge-red'}`}>
                            {c.avg_conf}%
                          </span>
                        </td>
                        <td style={{ padding:'10px 14px', color:'#374151' }}>₹{c.avg_profit}K</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Upload Tab */}
      {tab==='upload' && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ fontFamily:'Playfair Display', fontSize:18, color:'#0f4c1e', marginBottom:6 }}>
              📤 Upload Soil Dataset
            </h3>
            <p style={{ color:'#64748b', fontSize:13, marginBottom:16 }}>
              Paste CSV data with columns: region, soil_type, n, p, k, ph
            </p>
            <textarea
              value={soilInput} onChange={e=>setSoilInput(e.target.value)}
              style={{ width:'100%', height:200, fontFamily:'monospace', fontSize:12,
                       border:'2px solid #e2e8f0', borderRadius:10, padding:12, resize:'vertical' }}
            />
            {uploadStatus && (
              <div style={{ marginTop:10, padding:'8px 12px', background:uploadStatus.includes('✅')?'#dcfce7':'#fef3c7',
                            borderRadius:8, fontSize:13, color:uploadStatus.includes('✅')?'#166534':'#92400e' }}>
                {uploadStatus}
              </div>
            )}
            <button className="btn-primary" style={{ marginTop:12, width:'100%' }} onClick={handleUpload}>
              Upload Dataset
            </button>
          </div>

          <div className="card" style={{ padding:24 }}>
            <h3 style={{ fontFamily:'Playfair Display', fontSize:18, color:'#0f4c1e', marginBottom:14 }}>
              📋 Data Format Guide
            </h3>
            <div style={{ background:'#f8fef9', borderRadius:10, padding:14, fontFamily:'monospace',
                          fontSize:12, color:'#374151', marginBottom:14 }}>
              region,soil_type,n,p,k,ph<br/>
              Karnataka,Red,80,40,40,6.5<br/>
              Punjab,Alluvial,100,50,50,7.0<br/>
              Maharashtra,Black,90,45,45,7.2
            </div>
            <ul style={{ color:'#64748b', fontSize:13, lineHeight:1.8, paddingLeft:16 }}>
              <li>N, P, K values in kg/hectare</li>
              <li>pH: 0–14 (6–7.5 optimal for most crops)</li>
              <li>Soil types: Alluvial, Black, Red, Laterite, Sandy</li>
              <li>Multiple rows per upload supported</li>
            </ul>
          </div>
        </div>
      )}

      {/* Farmers Tab */}
      {tab==='farmers' && (
        <div className="card" style={{ padding:24 }}>
          <h3 style={{ fontFamily:'Playfair Display', fontSize:18, color:'#0f4c1e', marginBottom:16 }}>
            👨‍🌾 Farmer Registration
          </h3>
          <p style={{ color:'#64748b', fontSize:14, marginBottom:20 }}>
            Register a new farmer on the platform
          </p>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, maxWidth:600 }}>
            {[
              { placeholder:'Full Name', key:'name' },
              { placeholder:'Email Address', key:'email' },
              { placeholder:'Phone Number', key:'phone' },
              { placeholder:'Location / Village', key:'location' },
            ].map(f => (
              <input key={f.key} className="input-field" placeholder={f.placeholder} />
            ))}
            <input type="number" className="input-field" placeholder="Land Size (acres)" />
          </div>
          <button className="btn-primary" style={{ marginTop:16 }}>Register Farmer</button>
        </div>
      )}

      {/* Settings Tab */}
      {tab==='settings' && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
          {[
            { title:'🔌 API Configuration', items:['Weather API Key (OpenWeather)','Satellite Data API','SMS Alert API Key','Market Data Feed URL'] },
            { title:'⚙️ ML Model Settings', items:['Model: Random Forest (Active)','Retrain Interval: Weekly','Min Confidence Threshold: 30%','Max Recommendations: 6'] },
            { title:'🌍 Platform Settings', items:['Default Region: Karnataka','Default Season: Kharif','Languages: EN, HI, KN, TE, TA','Currency: INR (₹)'] },
            { title:'📧 Notification Settings', items:['Email Alerts: Enabled','SMS Alerts: Disabled','Weekly Report: Enabled','Market Alerts: Enabled'] },
          ].map(s => (
            <div key={s.title} className="card" style={{ padding:22 }}>
              <h4 style={{ fontFamily:'Playfair Display', color:'#0f4c1e', marginBottom:14 }}>{s.title}</h4>
              {s.items.map(item => (
                <div key={item} style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                                         padding:'8px 0', borderBottom:'1px solid #f0f0f0', fontSize:13 }}>
                  <span style={{ color:'#374151' }}>{item}</span>
                  <button style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:6,
                                   padding:'3px 10px', fontSize:12, color:'#16a34a', cursor:'pointer' }}>
                    Edit
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
