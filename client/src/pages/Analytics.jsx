import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { getAQIColor } from '../utils/helpers';
import { ChartSkeleton, StatSkeleton } from '../components/Skeletons';
import { HiOutlineTrendingUp, HiOutlineCalendar } from 'react-icons/hi';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const chartOpts = {
    responsive: true, maintainAspectRatio: false,
    scales: { x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', maxTicksLimit: 10 } }, y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } } },
    plugins: { legend: { labels: { color: '#94a3b8', usePointStyle: true } } },
};

export default function Analytics() {
    const [city, setCity] = useState('Bengaluru');
    const [cities, setCities] = useState([]);
    const [trend, setTrend] = useState([]);
    const [forecast, setForecast] = useState({ historical: [], forecast: [] });
    const [weekly, setWeekly] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/live-aqi/cities').then(r => setCities(r.data.data)).catch(() => { });
        fetchAll(city);
    }, []);

    const fetchAll = async (c) => {
        setLoading(true);
        try {
            const [trendRes, forecastRes, weeklyRes, summaryRes] = await Promise.all([
                api.get(`/live-aqi/trend/${c}`),
                api.get(`/analytics/forecast/${c}`),
                api.get(`/analytics/weekly?city=${c}`),
                api.get('/analytics/summary'),
            ]);
            setTrend(trendRes.data.data);
            setForecast(forecastRes.data.data);
            setWeekly(weeklyRes.data.data);
            setSummary(summaryRes.data.data);
        } catch (e) { toast.error('Failed to load analytics'); }
        finally { setLoading(false); }
    };

    const handleCityChange = (c) => { setCity(c); fetchAll(c); };

    const trendChart = {
        labels: trend.map(d => new Date(d.fetchedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })),
        datasets: [{ label: 'AQI', data: trend.map(d => d.aqi), borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.1)', fill: true, tension: 0.4, pointRadius: 2 }],
    };

    const forecastChart = {
        labels: [...forecast.historical.map(d => new Date(d.fetchedAt).toLocaleTimeString('en-US', { hour: '2-digit' })), ...forecast.forecast.map(d => new Date(d.fetchedAt).toLocaleTimeString('en-US', { hour: '2-digit' }))],
        datasets: [
            { label: 'Moving Avg', data: [...forecast.historical.map(d => d.aqi), ...Array(forecast.forecast.length).fill(null)], borderColor: '#6366f1', tension: 0.4, pointRadius: 2 },
            { label: 'Forecast', data: [...Array(forecast.historical.length).fill(null), ...forecast.forecast.map(d => d.aqi)], borderColor: '#f59e0b', borderDash: [5, 5], tension: 0.4, pointRadius: 3 },
        ],
    };

    const weeklyDates = [...new Set(weekly.map(d => d._id.date))].sort();
    const weeklyCities = [...new Set(weekly.map(d => d._id.city))];
    const colors = ['#6366f1', '#a855f7', '#22c55e', '#f59e0b', '#f43f5e'];
    const weeklyChart = {
        labels: weeklyDates,
        datasets: weeklyCities.map((c, i) => ({
            label: c,
            data: weeklyDates.map(d => { const match = weekly.find(w => w._id.date === d && w._id.city === c); return match ? Math.round(match.avgAqi) : null; }),
            borderColor: colors[i % colors.length], tension: 0.4, pointRadius: 2,
        })),
    };

    const perfChart = summary?.cityStats ? {
        labels: summary.cityStats.map(s => s._id),
        datasets: [{ label: 'Current AQI', data: summary.cityStats.map(s => s.latestAqi), backgroundColor: summary.cityStats.map(s => getAQIColor(s.latestAqi) + '80'), borderRadius: 8, borderWidth: 0 }],
    } : null;

    if (loading) return <div className="page-container space-y-6"><StatSkeleton /><div className="grid lg:grid-cols-2 gap-6"><ChartSkeleton /><ChartSkeleton /></div></div>;

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold flex items-center gap-3"><HiOutlineTrendingUp className="w-8 h-8 text-primary-400" /> Analytics</h1>
                    <p className="text-dark-400 mt-1">Advanced AQI analytics and forecasting</p>
                </div>
                <select value={city} onChange={e => handleCityChange(e.target.value)} className="glass-input text-sm py-2">
                    {cities.map(c => <option key={c.city} value={c.city}>{c.city}</option>)}
                </select>
            </div>

            {/* Summary Stats */}
            {summary && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {summary.cityStats.map(s => (
                        <div key={s._id} className="glass-card p-4 text-center">
                            <p className="text-sm font-semibold">{s._id}</p>
                            <p className="text-2xl font-bold mt-1" style={{ color: getAQIColor(s.latestAqi) }}>{s.latestAqi}</p>
                            <p className="text-xs text-dark-400">Avg: {Math.round(s.avgAqi)}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-4">24h AQI Trend — {city}</h3>
                    <div className="h-64"><Line data={trendChart} options={chartOpts} /></div>
                </motion.div>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-4">AQI Forecast — {city}</h3>
                    <div className="h-64"><Line data={forecastChart} options={chartOpts} /></div>
                </motion.div>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-4">Weekly City Comparison</h3>
                    <div className="h-64"><Line data={weeklyChart} options={chartOpts} /></div>
                </motion.div>
                {perfChart && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="glass-card p-6">
                        <h3 className="text-lg font-semibold mb-4">Current City Performance</h3>
                        <div className="h-64"><Bar data={perfChart} options={{ ...chartOpts, indexAxis: 'y', plugins: { legend: { display: false } } }} /></div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
