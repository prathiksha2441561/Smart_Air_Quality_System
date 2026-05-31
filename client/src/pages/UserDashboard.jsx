import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import api from '../utils/api';
import toast from 'react-hot-toast';
import AQIGauge from '../components/AQIGauge';
import { CardSkeleton, StatSkeleton } from '../components/Skeletons';
import { getAQIColor, getAQIBgClass, formatDateTime } from '../utils/helpers';
import { HiOutlineLocationMarker, HiOutlineRefresh, HiOutlineHeart } from 'react-icons/hi';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

export default function UserDashboard() {
    const [liveData, setLiveData] = useState([]);
    const [selectedCity, setSelectedCity] = useState(null);
    const [trend, setTrend] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [autoRefresh, setAutoRefresh] = useState(true);

    useEffect(() => { fetchData(); }, []);

    useEffect(() => {
        if (!autoRefresh) return;
        const interval = setInterval(fetchData, 60000);
        return () => clearInterval(interval);
    }, [autoRefresh]);

    const fetchData = async () => {
        try {
            const res = await api.get('/live-aqi/latest');
            setLiveData(res.data.data);
            setLastUpdated(new Date().toISOString());
            if (res.data.data.length > 0 && !selectedCity) {
                setSelectedCity(res.data.data[0]);
                fetchTrend(res.data.data[0].city);
            }
        } catch (e) { toast.error('Failed to fetch data'); }
        finally { setLoading(false); }
    };

    const fetchTrend = async (city) => {
        try {
            const res = await api.get(`/live-aqi/trend/${city}`);
            setTrend(res.data.data);
        } catch (e) { }
    };

    const selectCity = (data) => { setSelectedCity(data); fetchTrend(data.city); };

    const trendChart = {
        labels: trend.map(d => new Date(d.fetchedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })),
        datasets: [
            { label: 'AQI', data: trend.map(d => d.aqi), borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.1)', fill: true, tension: 0.4, pointRadius: 2 },
            { label: 'PM2.5', data: trend.map(d => d.pm25), borderColor: '#a855f7', backgroundColor: 'transparent', tension: 0.4, pointRadius: 2, borderDash: [5, 5] },
        ],
    };

    const pollutantChart = selectedCity ? {
        labels: ['PM2.5', 'PM10', 'O₃', 'NO₂', 'SO₂', 'CO'],
        datasets: [{
            label: selectedCity.city, data: [selectedCity.pm25, selectedCity.pm10, selectedCity.o3, selectedCity.no2, selectedCity.so2, selectedCity.co],
            backgroundColor: ['rgba(99,102,241,0.7)', 'rgba(168,85,247,0.7)', 'rgba(34,197,94,0.7)', 'rgba(245,158,11,0.7)', 'rgba(244,63,94,0.7)', 'rgba(14,165,233,0.7)'],
            borderRadius: 8, borderWidth: 0
        }],
    } : null;

    const getHealth = (aqi) => {
        if (aqi <= 50) return { level: 'Good', color: '#00e400', msg: 'Air quality is satisfactory. Safe for outdoor activities.', advice: ['Enjoy outdoor activities', 'Good for exercise and play'] };
        if (aqi <= 100) return { level: 'Moderate', color: '#ffff00', msg: 'Acceptable but some sensitivity concerns.', advice: ['Sensitive individuals should limit prolonged outdoor exertion', 'Monitor conditions if you have respiratory issues'] };
        if (aqi <= 150) return { level: 'Sensitive', color: '#ff7e00', msg: 'Unhealthy for sensitive groups.', advice: ['Reduce prolonged outdoor exertion', 'Use air purifiers indoors', 'Wear mask if needed'] };
        if (aqi <= 200) return { level: 'Unhealthy', color: '#ff0000', msg: 'Everyone may experience health effects.', advice: ['Avoid prolonged outdoor activities', 'Keep windows closed', 'Use N95 masks'] };
        if (aqi <= 300) return { level: 'Very Unhealthy', color: '#8f3f97', msg: 'Health alert: serious risk.', advice: ['Stay indoors', 'Run air purifiers', 'Avoid all outdoor activity'] };
        return { level: 'Hazardous', color: '#7e0023', msg: 'Health emergency.', advice: ['Remain indoors', 'Seal windows and doors', 'Seek medical attention if symptoms occur'] };
    };

    if (loading) return <div className="page-container"><StatSkeleton /><CardSkeleton count={5} /></div>;

    const health = selectedCity ? getHealth(selectedCity.aqi) : null;

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold">Air Quality Dashboard</h1>
                    <p className="text-dark-400 mt-1">Live AQI data for Karnataka, India</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-400 animate-pulse' : 'bg-dark-500'}`} />
                        <span className="text-xs text-dark-400">{autoRefresh ? 'Auto-refresh ON' : 'Paused'}</span>
                        <button onClick={() => setAutoRefresh(!autoRefresh)} className="text-xs text-primary-400 hover:text-primary-300">{autoRefresh ? 'Pause' : 'Resume'}</button>
                    </div>
                    {lastUpdated && <span className="text-xs text-dark-500">Updated: {formatDateTime(lastUpdated)}</span>}
                    <button onClick={fetchData} className="glass-button-secondary text-sm py-1.5 px-3"><HiOutlineRefresh className="w-4 h-4" /></button>
                </div>
            </div>

            {/* City Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {liveData.map((d, i) => (
                    <motion.div key={d.city} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                        onClick={() => selectCity(d)}
                        className={`glass-card-hover p-5 cursor-pointer text-center ${selectedCity?.city === d.city ? 'ring-2 ring-primary-500/50' : ''}`}>
                        <div className="flex items-center justify-center gap-1 text-sm text-dark-300 mb-2">
                            <HiOutlineLocationMarker className="w-3 h-3" /> {d.city}
                        </div>
                        <div className="text-3xl font-bold" style={{ color: getAQIColor(d.aqi) }}>{d.aqi}</div>
                        <span className={`aqi-badge text-[9px] mt-2 inline-block ${getAQIBgClass(d.aqi)}`}>{getHealth(d.aqi).level}</span>
                        <div className="flex justify-center gap-3 mt-3 text-xs text-dark-400">
                            <span>PM2.5: {d.pm25?.toFixed(0)}</span>
                            <span>PM10: {d.pm10?.toFixed(0)}</span>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Selected City Detail + Health */}
            <div className="grid lg:grid-cols-3 gap-6">
                {selectedCity && (
                    <motion.div key={selectedCity.city} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 flex flex-col items-center">
                        <h3 className="text-lg font-semibold mb-1">{selectedCity.city}</h3>
                        <p className="text-xs text-dark-400 mb-4">Karnataka, India</p>
                        <AQIGauge value={selectedCity.aqi} size={180} />
                        <div className="grid grid-cols-3 gap-2 mt-4 w-full">
                            {[{ l: 'PM2.5', v: selectedCity.pm25 }, { l: 'PM10', v: selectedCity.pm10 }, { l: 'O₃', v: selectedCity.o3 }, { l: 'NO₂', v: selectedCity.no2 }, { l: 'Temp', v: selectedCity.temperature }, { l: 'Humidity', v: selectedCity.humidity }].map(p => (
                                <div key={p.l} className="p-2 rounded-lg bg-white/5 text-center"><p className="text-[10px] text-dark-400">{p.l}</p><p className="text-sm font-semibold">{p.v?.toFixed(1) ?? '-'}</p></div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {health && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <HiOutlineHeart className="w-5 h-5 text-pink-400" />
                            <h3 className="font-semibold">Health Advisory</h3>
                            <span className="ml-auto px-3 py-1 rounded-lg text-xs font-medium" style={{ backgroundColor: health.color + '20', color: health.color }}>{health.level}</span>
                        </div>
                        <p className="text-sm text-dark-300 mb-4">{health.msg}</p>
                        <div className="space-y-2">
                            {health.advice.map((a, i) => (
                                <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-white/5"><span className="text-primary-400">•</span><span className="text-sm text-dark-300">{a}</span></div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {pollutantChart && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
                        <h3 className="font-semibold mb-4">Pollutant Levels</h3>
                        <div className="h-56"><Bar data={pollutantChart} options={{ responsive: true, maintainAspectRatio: false, indexAxis: 'y', scales: { x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } }, y: { grid: { display: false }, ticks: { color: '#94a3b8' } } }, plugins: { legend: { display: false } } }} /></div>
                    </motion.div>
                )}
            </div>

            {/* 24h Trend */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
                <h3 className="text-lg font-semibold mb-4">24h AQI Trend — {selectedCity?.city || 'Select a city'}</h3>
                <div className="h-64">
                    <Line data={trendChart} options={{
                        responsive: true, maintainAspectRatio: false,
                        scales: { x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', maxTicksLimit: 10 } }, y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } } },
                        plugins: { legend: { labels: { color: '#94a3b8', usePointStyle: true } } }
                    }} />
                </div>
            </motion.div>
        </div>
    );
}
