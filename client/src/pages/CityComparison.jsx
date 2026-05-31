import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import api from '../utils/api';
import toast from 'react-hot-toast';
import AQIGauge from '../components/AQIGauge';
import { getAQIColor } from '../utils/helpers';
import { HiOutlineSwitchHorizontal, HiOutlineCalendar, HiOutlineTrendingUp, HiOutlineTrendingDown } from 'react-icons/hi';
import { CardSkeleton } from '../components/Skeletons';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const CITIES = ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi'];

export default function CityComparison() {
    const [city1, setCity1] = useState('Bengaluru');
    const [city2, setCity2] = useState('Mysuru');
    const [comparison, setComparison] = useState(null);
    const [todayVsYesterday, setTodayVsYesterday] = useState(null);
    const [weekly, setWeekly] = useState([]);
    const [riskData, setRiskData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAll(); }, [city1, city2]);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [compRes, tvyRes, weekRes, riskRes] = await Promise.all([
                api.get(`/comparison/cities?city1=${city1}&city2=${city2}`),
                api.get(`/comparison/today-vs-yesterday?city=${city1}`),
                api.get(`/comparison/weekly?city1=${city1}&city2=${city2}`),
                api.get('/comparison/risk'),
            ]);
            setComparison(compRes.data.data);
            setTodayVsYesterday(tvyRes.data.data);
            setWeekly(weekRes.data.data);
            setRiskData(riskRes.data.data);
        } catch (e) { toast.error('Failed to load comparison'); }
        finally { setLoading(false); }
    };

    const weeklyDates = [...new Set(weekly.map(d => d._id.date))].sort();
    const weeklyChart = {
        labels: weeklyDates,
        datasets: [
            { label: city1, data: weeklyDates.map(d => { const m = weekly.find(w => w._id.date === d && w._id.city === city1); return m ? Math.round(m.avgAqi) : null; }), borderColor: '#6366f1', tension: 0.4, pointRadius: 3 },
            { label: city2, data: weeklyDates.map(d => { const m = weekly.find(w => w._id.date === d && w._id.city === city2); return m ? Math.round(m.avgAqi) : null; }), borderColor: '#f59e0b', tension: 0.4, pointRadius: 3 },
        ],
    };

    const swapCities = () => { setCity1(city2); setCity2(city1); };

    if (loading) return <div className="page-container"><CardSkeleton count={4} /></div>;

    const c1 = comparison?.city1;
    const c2 = comparison?.city2;
    const tvy = todayVsYesterday;

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold flex items-center gap-3"><HiOutlineSwitchHorizontal className="w-8 h-8 text-primary-400" /> City Comparison</h1>
                    <p className="text-dark-400 mt-1">Side-by-side AQI analysis for Karnataka cities</p>
                </div>
            </div>

            {/* City Selectors */}
            <div className="flex items-center gap-4 justify-center">
                <select value={city1} onChange={e => setCity1(e.target.value)} className="glass-input text-lg font-semibold py-3 px-6 text-center">{CITIES.map(c => <option key={c} value={c}>{c}</option>)}</select>
                <button onClick={swapCities} className="glass-button-secondary p-3 rounded-full"><HiOutlineSwitchHorizontal className="w-5 h-5" /></button>
                <select value={city2} onChange={e => setCity2(e.target.value)} className="glass-input text-lg font-semibold py-3 px-6 text-center">{CITIES.map(c => <option key={c} value={c}>{c}</option>)}</select>
            </div>

            {/* Side by Side Gauges */}
            {c1 && c2 && (
                <div className="grid md:grid-cols-2 gap-6">
                    {[{ data: c1, label: city1 }, { data: c2, label: city2 }].map(({ data, label }) => (
                        <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 text-center">
                            <h3 className="text-xl font-bold mb-2">{label}</h3>
                            <AQIGauge value={data.aqi || 0} size={160} />
                            {data.riskReport && (
                                <div className="mt-4 space-y-2">
                                    <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold`} style={{ backgroundColor: data.riskReport.risk.color + '20', color: data.riskReport.risk.color }}>
                                        {data.riskReport.risk.badge.toUpperCase()} — Severity {data.riskReport.risk.severity}/6
                                    </span>
                                    <div className="flex items-center justify-center gap-2 text-sm">
                                        <span className={`text-lg ${data.riskReport.trend.direction === 'increasing' ? 'text-red-400' : data.riskReport.trend.direction === 'decreasing' ? 'text-green-400' : 'text-dark-400'}`}>
                                            {data.riskReport.trend.indicator}
                                        </span>
                                        <span className="text-dark-300">{data.riskReport.trend.description}</span>
                                    </div>
                                    <p className="text-xs text-dark-400">{data.riskReport.risk.action}</p>
                                </div>
                            )}
                            <div className="grid grid-cols-3 gap-2 mt-4">
                                {[{ l: 'PM2.5', v: data.pm25 }, { l: 'PM10', v: data.pm10 }, { l: 'O₃', v: data.o3 }].map(p => (
                                    <div key={p.l} className="p-2 rounded-lg bg-white/5 text-center"><p className="text-[10px] text-dark-400">{p.l}</p><p className="text-sm font-semibold">{p.v?.toFixed(1) ?? '—'}</p></div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Today vs Yesterday */}
            {tvy && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><HiOutlineCalendar className="w-5 h-5 text-primary-400" /> {city1} — Today vs Yesterday</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="p-4 rounded-xl bg-white/5 text-center">
                            <p className="text-xs text-dark-400 mb-1">Today Avg</p>
                            <p className="text-2xl font-bold" style={{ color: getAQIColor(tvy.today.avgAqi) }}>{tvy.today.avgAqi}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 text-center">
                            <p className="text-xs text-dark-400 mb-1">Yesterday Avg</p>
                            <p className="text-2xl font-bold" style={{ color: getAQIColor(tvy.yesterday.avgAqi) }}>{tvy.yesterday.avgAqi}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 text-center">
                            <p className="text-xs text-dark-400 mb-1">Change</p>
                            <p className={`text-2xl font-bold ${tvy.change > 0 ? 'text-red-400' : tvy.change < 0 ? 'text-green-400' : 'text-dark-400'}`}>
                                {tvy.change > 0 ? '+' : ''}{tvy.change}
                            </p>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 text-center">
                            <p className="text-xs text-dark-400 mb-1">Trend</p>
                            <p className="text-lg font-bold">{tvy.trend.indicator} {tvy.trend.description}</p>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Weekly Chart */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
                <h3 className="text-lg font-semibold mb-4">Weekly AQI Comparison</h3>
                <div className="h-72">
                    <Line data={weeklyChart} options={{ responsive: true, maintainAspectRatio: false, scales: { x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } }, y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } } }, plugins: { legend: { labels: { color: '#94a3b8', usePointStyle: true } } } }} />
                </div>
            </motion.div>

            {/* Risk Classification Table */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
                <div className="p-6 border-b border-white/5"><h3 className="text-lg font-semibold">AI Risk Classification — All Cities</h3></div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead><tr className="border-b border-white/5">
                            {['City', 'AQI', 'Risk Level', 'Severity', 'Trend', 'Score', 'Action'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-dark-400 uppercase">{h}</th>)}
                        </tr></thead>
                        <tbody>
                            {riskData.map(r => (
                                <tr key={r.city} className="border-b border-white/5 hover:bg-white/5">
                                    <td className="px-4 py-3 font-semibold">{r.city}</td>
                                    <td className="px-4 py-3 font-bold" style={{ color: getAQIColor(r.aqi) }}>{r.aqi}</td>
                                    <td className="px-4 py-3"><span className="px-2 py-1 rounded-lg text-xs font-bold" style={{ backgroundColor: r.risk.color + '20', color: r.risk.color }}>{r.risk.level}</span></td>
                                    <td className="px-4 py-3 text-sm">{r.risk.severity}/6</td>
                                    <td className="px-4 py-3"><span className={r.trend.direction === 'increasing' ? 'text-red-400' : r.trend.direction === 'decreasing' ? 'text-green-400' : 'text-dark-400'}>{r.trend.indicator} {r.trend.description}</span></td>
                                    <td className="px-4 py-3 font-bold">{r.overallScore}/10</td>
                                    <td className="px-4 py-3 text-xs text-dark-300">{r.risk.action}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}
