import axios from 'axios';

const BASE = 'http://localhost:5000/api';

export const api = {
  recommend: (data) => axios.post(`${BASE}/recommend`, data),
  market: ()       => axios.get(`${BASE}/market`),
  marketHistory: (crop) => axios.get(`${BASE}/market/history/${crop}`),
  weather: (loc)   => axios.get(`${BASE}/weather/${loc}`),
  stats:   ()      => axios.get(`${BASE}/stats`),
  mapZones:()      => axios.get(`${BASE}/map/zones`),
  adminAnalytics:()=> axios.get(`${BASE}/admin/analytics`),
  addFarmer:(data) => axios.post(`${BASE}/farmers`, data),
};

export const SEASONS = ["Kharif","Rabi","Zaid","Summer","Winter","Monsoon"];
export const MONTHS  = ["January","February","March","April","May","June",
                        "July","August","September","October","November","December"];
export const SOIL_TYPES = ["Alluvial","Black Cotton","Red","Laterite","Sandy","Loamy","Clay","Silt"];
export const REGIONS = ["Karnataka","Punjab","Maharashtra","Tamil Nadu","Rajasthan","West Bengal","Uttar Pradesh","Gujarat"];

export const CROP_ICONS = {
  Rice:"🌾", Wheat:"🌾", Maize:"🌽", Cotton:"🌿", Sugarcane:"🎋",
  Soybean:"🫘", Groundnut:"🥜", Chickpea:"🫘", Mustard:"🌻",
  Tomato:"🍅", Potato:"🥔", Onion:"🧅", Jowar:"🌾", Bajra:"🌾",
  Turmeric:"🟡", Mango:"🥭", Banana:"🍌", Lemon:"🍋",
};

export const formatINR = (v) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(v);
