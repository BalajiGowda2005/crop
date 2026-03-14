import React, { useState, useRef, useEffect } from 'react';

const SUGGESTIONS = [
  "What is the best crop for black cotton soil?",
  "How much water does wheat need?",
  "When should I plant rice in Karnataka?",
  "What fertilizer is best for maize?",
  "How to improve soil nitrogen naturally?",
  "What is NPK ratio for tomatoes?",
];

const SYSTEM_PROMPT = `You are AgriBot, an expert AI agricultural advisor for Indian farmers. 
You have deep knowledge of:
- Indian crops: Rice, Wheat, Maize, Cotton, Sugarcane, Soybean, Jowar, Bajra, Chickpea, Mustard, Turmeric, Tomato, Potato, Onion, Groundnut
- Indian soil types: Alluvial, Black Cotton, Red, Laterite, Sandy, Loamy
- Indian seasons: Kharif (Jun-Oct), Rabi (Oct-Mar), Zaid (Mar-Jun)
- NPK requirements, irrigation, pest management, fertilizers
- Market trends and crop economics in India
- Government schemes like PM-KISAN, MSP, crop insurance

Always give practical, actionable advice in simple language. When giving numbers, use Indian units (qtl, bigha, acres). 
Be encouraging and helpful. If asked in Hindi or regional language, respond in that language.
Keep responses concise and clear with bullet points where appropriate.`;

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    { role:'assistant', content:"🌱 Namaste! I'm AgriBot, your AI agricultural advisor. Ask me anything about crops, soil, weather, or farming in India!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' });
  }, [messages]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput('');

    const userMsg = { role:'user', content:msg };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    setLoading(true);

    try {
      const apiMessages = newMsgs
        .filter(m => m.role !== 'system')
        .map(m => ({ role:m.role, content:m.content }));

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({
          model:'claude-sonnet-4-20250514',
          max_tokens:1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        })
      });

      const data = await res.json();
      const reply = data.content?.[0]?.text || "I couldn't process that. Please try again.";
      setMessages(prev => [...prev, { role:'assistant', content:reply }]);
    } catch(e) {
      setMessages(prev => [...prev, {
        role:'assistant',
        content:"⚠️ Connection issue. Please ensure the API is configured. In the meantime — for crop questions, try: 🌾 Rice needs N:80-120, P:30-60, K:30-60 kg/ha, temperature 20-35°C, rainfall 150-300mm."
      }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth:900, margin:'0 auto', padding:'32px 20px' }}>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:'clamp(1.6rem,4vw,2.2rem)', color:'#0f4c1e', marginBottom:6 }}>
          🤖 AI Agricultural Assistant
        </h1>
        <p style={{ color:'#64748b' }}>Ask anything about farming, crops, soil & market in any language</p>
      </div>

      {/* Chat Container */}
      <div className="card" style={{ overflow:'hidden' }}>
        {/* Header */}
        <div style={{ background:'linear-gradient(135deg,#0f4c1e,#16a34a)', padding:'16px 24px',
                      display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:44, height:44, background:'rgba(255,255,255,0.2)', borderRadius:'50%',
                        display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>
            🤖
          </div>
          <div>
            <div style={{ color:'white', fontWeight:700, fontSize:16 }}>AgriBot</div>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <div className="animate-pulse-green" style={{ width:8, height:8, background:'#86efac',
                             borderRadius:'50%' }} />
              <span style={{ color:'rgba(255,255,255,0.8)', fontSize:12 }}>AI-Powered • Always Available</span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div style={{ height:440, overflowY:'auto', padding:20, display:'flex', flexDirection:'column', gap:14 }}>
          {messages.map((m,i) => (
            <div key={i} style={{ display:'flex', justifyContent:m.role==='user'?'flex-end':'flex-start' }}>
              <div style={{
                maxWidth:'78%', padding:'12px 16px', borderRadius:14,
                background:m.role==='user'
                  ? 'linear-gradient(135deg,#16a34a,#15803d)'
                  : 'white',
                color:m.role==='user'?'white':'#1a2e1a',
                boxShadow:'0 2px 8px rgba(0,0,0,0.08)',
                fontSize:14, lineHeight:1.7,
                borderBottomRightRadius:m.role==='user'?4:14,
                borderBottomLeftRadius:m.role==='assistant'?4:14,
                border:m.role==='assistant'?'1px solid #e2e8f0':'none',
                whiteSpace:'pre-wrap',
              }}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display:'flex', gap:6, padding:'12px 16px', background:'white', borderRadius:14,
                          width:'fit-content', boxShadow:'0 2px 8px rgba(0,0,0,0.08)', border:'1px solid #e2e8f0' }}>
              {[0,1,2].map(j=>(
                <div key={j} style={{ width:8, height:8, background:'#16a34a', borderRadius:'50%',
                                      animation:`bounce 1.2s ease infinite`, animationDelay:`${j*0.2}s` }} />
              ))}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        <div style={{ padding:'0 20px 12px', display:'flex', gap:8, flexWrap:'wrap' }}>
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={()=>send(s)}
                    style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:20,
                             padding:'5px 12px', fontSize:12, color:'#166534', cursor:'pointer',
                             transition:'background 0.15s' }}
                    onMouseOver={e=>e.currentTarget.style.background='#dcfce7'}
                    onMouseOut={e=>e.currentTarget.style.background='#f0fdf4'}>
              {s}
            </button>
          ))}
        </div>

        {/* Input */}
        <div style={{ padding:'12px 20px 20px', display:'flex', gap:10 }}>
          <input className="input-field" placeholder="Ask about any crop, soil, fertilizer, or farming practice..."
                 value={input} onChange={e=>setInput(e.target.value)}
                 onKeyDown={e=>e.key==='Enter'&&send()} />
          <button className="btn-primary" onClick={()=>send()} disabled={loading || !input.trim()}
                  style={{ flexShrink:0, padding:'10px 20px' }}>
            Send ↑
          </button>
        </div>
      </div>

      {/* Info */}
      <div style={{ marginTop:16, display:'flex', gap:16, flexWrap:'wrap' }}>
        {['🌍 Multilingual Support','🌾 Crop Expertise','📊 Market Insights','☁️ Weather Advice'].map(t=>(
          <div key={t} style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:8,
                                padding:'6px 14px', fontSize:12, color:'#64748b' }}>{t}</div>
        ))}
      </div>

      <style>{`
        @keyframes bounce {
          0%,60%,100%{transform:translateY(0)}
          30%{transform:translateY(-6px)}
        }
      `}</style>
    </div>
  );
}
