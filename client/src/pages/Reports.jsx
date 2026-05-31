import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { getAQIColor, formatNumber } from '../utils/helpers';
import { CardSkeleton } from '../components/Skeletons';
import { HiOutlineDocumentReport, HiOutlineDownload, HiOutlineFilter, HiOutlineCalendar, HiOutlineDocumentText } from 'react-icons/hi';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

export default function Reports() {
    const [cities] = useState(['', 'Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi']);
    const [report, setReport] = useState(null);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({ city: '', startDate: '', endDate: '', period: 'week' });

    useEffect(() => { fetchSummary('week'); }, []);

    const fetchSummary = async (period) => {
        try { const res = await api.get(`/reports/summary?period=${period}`); setSummary(res.data.data); } catch (e) { }
    };

    const generateReport = async () => {
        setLoading(true);
        try {
            const p = new URLSearchParams({ source: 'live' });
            if (filters.city) p.append('city', filters.city);
            if (filters.startDate) p.append('startDate', filters.startDate);
            if (filters.endDate) p.append('endDate', filters.endDate);
            const res = await api.get(`/reports/generate?${p}`);
            setReport(res.data.data);
            toast.success('Report generated!');
        } catch (e) { toast.error('Failed to generate report'); }
        finally { setLoading(false); }
    };

    const downloadCSV = async () => {
        try {
            const p = new URLSearchParams({ source: 'live', format: 'csv' });
            if (filters.city) p.append('city', filters.city);
            if (filters.startDate) p.append('startDate', filters.startDate);
            if (filters.endDate) p.append('endDate', filters.endDate);
            const res = await api.get(`/reports/generate?${p}`, { responseType: 'blob' });
            const blob = new Blob([res.data], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = `aqi-report-${new Date().toISOString().split('T')[0]}.csv`; a.click();
            URL.revokeObjectURL(url);
            toast.success('CSV downloaded!');
        } catch (e) { toast.error('CSV download failed'); }
    };

    const downloadPDF = async () => {
        try {
            const p = new URLSearchParams({ source: 'live', format: 'pdf' });
            if (filters.city) p.append('city', filters.city);
            if (filters.startDate) p.append('startDate', filters.startDate);
            if (filters.endDate) p.append('endDate', filters.endDate);
            const res = await api.get(`/reports/generate?${p}`, { responseType: 'blob' });
            const blob = new Blob([res.data], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = `aqi-report-${new Date().toISOString().split('T')[0]}.pdf`; a.click();
            URL.revokeObjectURL(url);
            toast.success('PDF downloaded!');
        } catch (e) { toast.error('PDF download failed'); }
    };

    const printDashboard = () => { window.print(); };

    const dailyChart = summary?.dailyAvg ? {
        labels: [...new Set(summary.dailyAvg.map(d => d._id.date))],
        datasets: [...new Set(summary.dailyAvg.map(d => d._id.city))].map((city, i) => ({
            label: city,
            data: [...new Set(summary.dailyAvg.map(d => d._id.date))].map(date => {
                const match = summary.dailyAvg.find(d => d._id.date === date && d._id.city === city);
                return match ? Math.round(match.avgAqi) : null;
            }),
            borderColor: ['#6366f1', '#a855f7', '#22c55e', '#f59e0b', '#f43f5e'][i % 5],
            tension: 0.4, pointRadius: 2,
        })),
    } : null;

    const perfChart = summary?.cityPerformance ? {
        labels: summary.cityPerformance.map(c => c.city),
        datasets: [{ label: 'Avg AQI', data: summary.cityPerformance.map(c => c.avgAqi), backgroundColor: summary.cityPerformance.map(c => getAQIColor(c.avgAqi) + '80'), borderRadius: 8, borderWidth: 0 }],
    } : null;

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold flex items-center gap-3"><HiOutlineDocumentReport className="w-8 h-8 text-primary-400" /> Reports</h1>
                    <p className="text-dark-400 mt-1">Generate, export, and print air quality reports</p>
                </div>
                <button onClick={printDashboard} className="glass-button-secondary text-sm py-2 px-4">🖨️ Print</button>
            </div>

            {/* Filters */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><HiOutlineFilter className="w-5 h-5 text-primary-400" /> Report Filters</h3>
                <div className="grid md:grid-cols-4 gap-4">
                    <div><label className="block text-sm font-medium text-dark-300 mb-1">City</label>
                        <select value={filters.city} onChange={e => setFilters({ ...filters, city: e.target.value })} className="glass-input w-full">
                            <option value="">All Cities</option>
                            {cities.filter(c => c).map(c => <option key={c} value={c}>{c}</option>)}
                        </select></div>
                    <div><label className="block text-sm font-medium text-dark-300 mb-1">Start Date</label><input type="date" value={filters.startDate} onChange={e => setFilters({ ...filters, startDate: e.target.value })} className="glass-input w-full" /></div>
                    <div><label className="block text-sm font-medium text-dark-300 mb-1">End Date</label><input type="date" value={filters.endDate} onChange={e => setFilters({ ...filters, endDate: e.target.value })} className="glass-input w-full" /></div>
                    <div className="flex items-end gap-2">
                        <button onClick={generateReport} disabled={loading} className="glass-button flex-1 flex items-center justify-center gap-2 text-sm">
                            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><HiOutlineDocumentReport className="w-4 h-4" /> Generate</>}
                        </button>
                        <button onClick={downloadCSV} className="glass-button-secondary flex items-center gap-1 text-sm px-3" title="Export CSV"><HiOutlineDownload className="w-4 h-4" /></button>
                        <button onClick={downloadPDF} className="glass-button-secondary flex items-center gap-1 text-sm px-3 text-red-400" title="Export PDF"><HiOutlineDocumentText className="w-4 h-4" /></button>
                    </div>
                </div>
            </motion.div>

            {/* Period */}
            <div className="flex items-center gap-2">
                <HiOutlineCalendar className="w-5 h-5 text-dark-400" /><span className="text-sm text-dark-400">Period:</span>
                {['week', 'month', 'quarter'].map(p => (
                    <button key={p} onClick={() => { setFilters({ ...filters, period: p }); fetchSummary(p); }}
                        className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${filters.period === p ? 'bg-primary-600 text-white' : 'bg-white/5 text-dark-300 hover:bg-white/10'}`}>{p.charAt(0).toUpperCase() + p.slice(1)}</button>
                ))}
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
                {dailyChart && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
                        <h3 className="text-lg font-semibold mb-4">Daily Trends by City</h3>
                        <div className="h-64"><Line data={dailyChart} options={{ responsive: true, maintainAspectRatio: false, scales: { x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', maxTicksLimit: 7 } }, y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } } }, plugins: { legend: { labels: { color: '#94a3b8', usePointStyle: true } } } }} /></div>
                    </motion.div>
                )}
                {perfChart && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="glass-card p-6">
                        <h3 className="text-lg font-semibold mb-4">City AQI Performance</h3>
                        <div className="h-64"><Bar data={perfChart} options={{ responsive: true, maintainAspectRatio: false, indexAxis: 'y', scales: { x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } }, y: { grid: { display: false }, ticks: { color: '#94a3b8' } } }, plugins: { legend: { display: false } } }} /></div>
                    </motion.div>
                )}
            </div>

            {/* Report Stats */}
            {report?.summary && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <h3 className="text-lg font-semibold">Report Summary</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                        {[
                            { label: 'Readings', value: report.summary.totalReadings },
                            { label: 'Avg AQI', value: report.summary.averageAqi, color: getAQIColor(report.summary.averageAqi) },
                            { label: 'Max AQI', value: report.summary.maxAqi, color: getAQIColor(report.summary.maxAqi) },
                            { label: 'Min AQI', value: report.summary.minAqi, color: getAQIColor(report.summary.minAqi) },
                            { label: 'Avg PM2.5', value: report.summary.averagePm25 },
                            { label: 'Avg PM10', value: report.summary.averagePm10 },
                        ].map(item => (
                            <div key={item.label} className="glass-card p-4 text-center">
                                <p className="text-xs text-dark-400 mb-1">{item.label}</p>
                                <p className="text-xl font-bold" style={{ color: item.color || '#fff' }}>{formatNumber(item.value, 0)}</p>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    );
}
