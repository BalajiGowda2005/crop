import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import FarmerDashboard from './pages/FarmerDashboard';
import CropRecommend from './pages/CropRecommend';
import MarketAnalysis from './pages/MarketAnalysis';
import LandMap from './pages/LandMap';
import AIAssistant from './pages/AIAssistant';
import AdminPanel from './pages/AdminPanel';

export default function App() {
  const [lang, setLang] = useState('EN');

  return (
    <BrowserRouter>
      <div style={{ minHeight:'100vh', background:'#fefdf8' }}>
        <Navbar lang={lang} setLang={setLang} />
        <main>
          <Routes>
            <Route path="/"          element={<Home />} />
            <Route path="/dashboard" element={<FarmerDashboard />} />
            <Route path="/recommend" element={<CropRecommend />} />
            <Route path="/market"    element={<MarketAnalysis />} />
            <Route path="/map"       element={<LandMap />} />
            <Route path="/assistant" element={<AIAssistant />} />
            <Route path="/admin"     element={<AdminPanel />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
