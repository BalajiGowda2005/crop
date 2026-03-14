import React, { useState, useEffect } from 'react';
import { api, CROP_ICONS } from '../utils/api';

const SUITABILITY_COLORS = {
  90: '#15803d', 80: '#22c55e', 70: '#86efac', 60: '#fde68a', 50: '#fbbf24',
};

function getColor(s) {
  if (s >= 90) return '#15803d';
  if (s >= 80) return '#22c55e';
  if (s >= 70) return '#86efac';
  if (s >= 60) return '#fbbf24';
  return '#ef4444';
}

export default function LandMap() {
  const [zones, setZones] = useState([]);
  const [selected, setSelected] = useState(null);
  const [Map, setMap] = useState(null);

  useEffect(() => {
    api.mapZones().then(r => setZones(r.data.zones)).catch(()=>{});
    // Dynamic import for Leaflet (SSR safe)
    import('react-leaflet').then(m => setMap(m)).catch(()=>{});
  }, []);

  return (
    <div style={{ maxWidth:1200, margin:'0 auto', padding:'32px 20px' }}>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:'clamp(1.6rem,4vw,2.2rem)', color:'#0f4c1e', marginBottom:6 }}>
          🗺️ Land Suitability Map
        </h1>
        <p style={{ color:'#64748b' }}>Color-coded crop recommendations across agricultural zones</p>
      </div>

      {/* Legend */}
      <div style={{ display:'flex', gap:12, marginBottom:20, flexWrap:'wrap' }}>
        {[
          { label:'Excellent (90%+)', color:'#15803d' },
          { label:'Very Good (80–90%)', color:'22c55e' },
          { label:'Good (70–80%)', color:'#86efac' },
          { label:'Moderate (60–70%)', color:'#fbbf24' },
          { label:'Low (<60%)', color:'#ef4444' },
        ].map(l => (
          <div key={l.label} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, color:'#374151' }}>
            <div style={{ width:12, height:12, borderRadius:3, background:l.color }} />
            {l.label}
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:20 }}>

        {/* Map placeholder (Leaflet renders after hydration) */}
        <div className="map-container card" style={{ minHeight:480, padding:0, overflow:'hidden', position:'relative' }}>
          {Map ? (
            <Map.MapContainer center={[22, 80]} zoom={5}
                              style={{ height:480, width:'100%', borderRadius:16 }}>
              <Map.TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
              />
              {zones.map(z => (
                <Map.CircleMarker key={z.id} center={[z.lat, z.lng]}
                                  radius={20}
                                  pathOptions={{ color: getColor(z.suitability), fillColor: getColor(z.suitability), fillOpacity:0.7 }}
                                  eventHandlers={{ click: ()=>setSelected(z) }}>
                  <Map.Popup>
                    <div style={{ fontFamily:'DM Sans', minWidth:150 }}>
                      <strong style={{ color:'#0f4c1e' }}>{z.name}</strong><br/>
                      <span>🌾 Best Crop: {z.crop}</span><br/>
                      <span>🏆 Suitability: {z.suitability}%</span><br/>
                      <span>🪱 Soil: {z.soil}</span>
                    </div>
                  </Map.Popup>
                </Map.CircleMarker>
              ))}
            </Map.MapContainer>
          ) : (
            /* Fallback SVG map of India */
            <div style={{ height:480, background:'#f0fdf4', display:'flex', flexDirection:'column',
                          alignItems:'center', justifyContent:'center', padding:20 }}>
              <div style={{ fontSize:48, marginBottom:12 }}>🗺️</div>
              <p style={{ color:'#64748b', fontSize:14, textAlign:'center' }}>
                Interactive map loads when Leaflet is installed.<br/>
                Run: <code style={{ background:'#f1f5f9', padding:'2px 6px', borderRadius:4 }}>npm install leaflet react-leaflet</code>
              </p>
              {/* Fallback zone cards */}
              <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:20, justifyContent:'center' }}>
                {zones.map(z => (
                  <div key={z.id} onClick={()=>setSelected(z)}
                       style={{ background:getColor(z.suitability), color:'white', borderRadius:8,
                                padding:'6px 12px', fontSize:12, cursor:'pointer', fontWeight:600 }}>
                    {z.name}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Zone Detail Panel */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {selected ? (
            <div className="card" style={{ padding:22, border:`2px solid ${getColor(selected.suitability)}` }}>
              <h3 style={{ fontFamily:'Playfair Display', fontSize:18, color:'#0f4c1e', marginBottom:14 }}>
                {selected.name}
              </h3>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {[
                  { icon:'🌾', label:'Best Crop', value:`${CROP_ICONS[selected.crop]||'🌿'} ${selected.crop}` },
                  { icon:'🏆', label:'Suitability', value:`${selected.suitability}%` },
                  { icon:'🪱', label:'Soil Type', value:selected.soil },
                  { icon:'📍', label:'Coordinates', value:`${selected.lat}°N, ${selected.lng}°E` },
                ].map(d => (
                  <div key={d.label} style={{ display:'flex', justifyContent:'space-between', padding:'10px 14px',
                                              background:'#f8fef9', borderRadius:8, alignItems:'center' }}>
                    <span style={{ color:'#64748b', fontSize:13 }}>{d.icon} {d.label}</span>
                    <span style={{ fontWeight:600, color:'#0f4c1e', fontSize:14 }}>{d.value}</span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop:14 }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'#94a3b8', marginBottom:4 }}>
                  <span>Suitability</span><span>{selected.suitability}%</span>
                </div>
                <div style={{ height:10, background:'#e2e8f0', borderRadius:5 }}>
                  <div style={{ height:'100%', borderRadius:5, background:getColor(selected.suitability),
                                width:`${selected.suitability}%`, transition:'width 0.6s' }} />
                </div>
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding:22, textAlign:'center', color:'#94a3b8' }}>
              <div style={{ fontSize:40, marginBottom:10 }}>👆</div>
              <p style={{ fontSize:14 }}>Click on a zone on the map to see detailed crop suitability</p>
            </div>
          )}

          {/* All Zones List */}
          <div className="card" style={{ padding:20 }}>
            <h4 style={{ fontFamily:'Playfair Display', color:'#0f4c1e', marginBottom:14, fontSize:15 }}>
              All Zones
            </h4>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {zones.map(z => (
                <div key={z.id}
                     onClick={()=>setSelected(z)}
                     style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                              padding:'8px 12px', borderRadius:8, cursor:'pointer',
                              background: selected?.id===z.id ? '#f0fdf4' : '#fafafa',
                              border: selected?.id===z.id ? '1px solid #16a34a' : '1px solid #e2e8f0' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:10, height:10, borderRadius:'50%', background:getColor(z.suitability) }} />
                    <span style={{ fontSize:13, fontWeight:500 }}>{z.name}</span>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:13, fontWeight:600, color:getColor(z.suitability) }}>{z.suitability}%</div>
                    <div style={{ fontSize:11, color:'#94a3b8' }}>{z.crop}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
