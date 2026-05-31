import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { getAQIColor, formatNumber } from '../utils/helpers';
import { StatSkeleton, ChartSkeleton, CardSkeleton } from '../components/Skeletons';
import { HiOutlineDatabase, HiOutlineUsers, HiOutlineStatusOnline, HiOutlineExclamation, HiOutlineTrendingUp, HiOutlineServer, HiOutlineLightningBolt } from 'react-icons/hi';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

export default function AdminDashboard() {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAnalytics(); }, []);

    const fetchAnalytics = async () => {
        try { const res = await api.get('/admin-analytics'); setAnalytics(res.data.data); } catch (e) { toast.error('Failed to load analytics'); } finally { setLoading(false); }
    };

    if (loading) return <div className="page-container"><StatSkeleton /><div className="grid lg:grid-cols-2 gap-6"><ChartSkeleton /><ChartSkeleton /></div><CardSkeleton count={3} /></div>;

    const d = analytics;
    const statCards = [
        { icon: HiOutlineLightningBolt, label: 'Most Polluted', value: d?.mostPolluted?._id || '—', sub: d?.mostPolluted ? `Avg AQI: ${Math.round(d.mostPolluted.avgAqi)}` : '', color: 'text-red-400', bg: 'bg-red-400/10' },
        { icon: HiOutlineDatabase, label: 'Live Data Entries', value: formatNumber(d?.liveData?.total || 0, 0), sub: `${d?.liveData?.today || 0} today`, color: 'text-primary-400', bg: 'bg-primary-400/10' },
        { icon: HiOutlineUsers, label: 'Users', value: d?.users?.total || 0, sub: `${d?.users?.admins} admins`, color: 'text-purple-400', bg: 'bg-purple-400/10' },
        { icon: HiOutlineStatusOnline, label: 'Sensors', value: `${d?.sensors?.active}/${d?.sensors?.total}`, sub: 'Active', color: 'text-green-400', bg: 'bg-green-400/10' },
        { icon: HiOutlineExclamation, label: 'Alerts', value: d?.alerts?.unresolved || 0, sub: `${d?.alerts?.critical || 0} critical`, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
        { icon: HiOutlineServer, label: 'Errors Today', value: d?.logs?.errorsToday || 0, sub: `${d?.logs?.total || 0} total logs`, color: 'text-orange-400', bg: 'bg-orange-400/10' },
    ];

    const cityBarChart = d?.cityAverages ? {
        labels: d.cityAverages.map(c => c.city),
        datasets: [{ label: 'Avg AQI', data: d.cityAverages.map(c => c.avgAqi), backgroundColor: d.cityAverages.map(c => getAQIColor(c.avgAqi) + '80'), borderRadius: 8, borderWidth: 0 }],
    } : null;

    const trendChart = d?.dailyTrend ? {
        labels: d.dailyTrend.map(t => t._id),
        datasets: [{ label: 'Avg AQI', data: d.dailyTrend.map(t => Math.round(t.avgAqi)), borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.1)', fill: true, tension: 0.4, pointRadius: 3 }],
    } : null;

    const alertChart = d?.alerts ? {
        labels: ['Resolved', 'Unresolved', 'Critical'],
        datasets: [{ data: [(d.alerts.total || 0) - (d.alerts.unresolved || 0), (d.alerts.unresolved || 0) - (d.alerts.critical || 0), d.alerts.critical || 0], backgroundColor: ['rgba(34,197,94,0.7)', 'rgba(245,158,11,0.7)', 'rgba(239,68,68,0.7)'], borderWidth: 0 }],
    } : null;

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold">Admin Dashboard</h1>
                    <p className="text-dark-400 mt-1">Enterprise analytics and system overview</p>
                </div>
                <Link to="/system-health" className="glass-button-secondary text-sm py-2 px-4 flex items-center gap-2"><HiOutlineServer className="w-4 h-4" /> System Health</Link>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {statCards.map((s, i) => (
                    <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-4">
                        <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
                        <p className="text-xl font-bold">{s.value}</p>
                        <p className="text-xs text-dark-400 mt-0.5">{s.label}</p>
                        <p className="text-[10px] text-dark-500">{s.sub}</p>
                    </motion.div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
                {cityBarChart && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
                        <h3 className="text-lg font-semibold mb-4">Avg AQI by City (This Week)</h3>
                        <div className="h-64"><Bar data={cityBarChart} options={{ responsive: true, maintainAspectRatio: false, indexAxis: 'y', scales: { x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } }, y: { grid: { display: false }, ticks: { color: '#94a3b8' } } }, plugins: { legend: { display: false } } }} /></div>
                    </motion.div>
                )}
                {trendChart && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="glass-card p-6">
                        <h3 className="text-lg font-semibold mb-4">7-Day AQI Trend (All Cities)</h3>
                        <div className="h-64"><Line data={trendChart} options={{ responsive: true, maintainAspectRatio: false, scales: { x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } }, y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } } }, plugins: { legend: { labels: { color: '#94a3b8' } } } }} /></div>
                    </motion.div>
                )}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {alertChart && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 flex flex-col items-center">
                        <h3 className="text-lg font-semibold mb-4 self-start">Alert Distribution</h3>
                        <div className="w-48 h-48"><Doughnut data={alertChart} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', usePointStyle: true } } } }} /></div>
                    </motion.div>
                )}

                {/* City Details Table */}
                {d?.cityAverages && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden lg:col-span-2">
                        <div className="p-5 border-b border-white/5"><h3 className="text-lg font-semibold">City Performance</h3></div>
                        <table className="w-full">
                            <thead><tr className="border-b border-white/5">{['City', 'Avg AQI', 'PM2.5', 'PM10', 'Readings'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-dark-400 uppercase">{h}</th>)}</tr></thead>
                            <tbody>
                                {d.cityAverages.map(c => (
                                    <tr key={c.city} className="border-b border-white/5 hover:bg-white/5">
                                        <td className="px-4 py-3 font-semibold">{c.city}</td>
                                        <td className="px-4 py-3 font-bold" style={{ color: getAQIColor(c.avgAqi) }}>{c.avgAqi}</td>
                                        <td className="px-4 py-3 text-sm text-dark-300">{c.avgPm25}</td>
                                        <td className="px-4 py-3 text-sm text-dark-300">{c.avgPm10}</td>
                                        <td className="px-4 py-3 text-sm text-dark-400">{c.totalReadings}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
