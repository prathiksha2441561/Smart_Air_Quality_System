import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatDateTime } from '../utils/helpers';
import { StatSkeleton, TableSkeleton } from '../components/Skeletons';
import { HiOutlineServer, HiOutlineDatabase, HiOutlineClock, HiOutlineCheckCircle, HiOutlineExclamationCircle, HiOutlineTrash, HiOutlineRefresh } from 'react-icons/hi';

export default function SystemHealth() {
    const [health, setHealth] = useState(null);
    const [logs, setLogs] = useState([]);
    const [logStats, setLogStats] = useState(null);
    const [logFilter, setLogFilter] = useState({ type: '', level: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAll(); }, []);

    const fetchAll = async () => {
        try {
            const [healthRes, logsRes, statsRes] = await Promise.all([
                api.get('/system-health'),
                api.get('/logs?limit=30'),
                api.get('/logs/stats'),
            ]);
            setHealth(healthRes.data.data);
            setLogs(logsRes.data.data);
            setLogStats(statsRes.data.data);
        } catch (e) { toast.error('Failed to load system health'); }
        finally { setLoading(false); }
    };

    const fetchLogs = async () => {
        try {
            const params = new URLSearchParams({ limit: '30' });
            if (logFilter.type) params.append('type', logFilter.type);
            if (logFilter.level) params.append('level', logFilter.level);
            const res = await api.get(`/logs?${params}`);
            setLogs(res.data.data);
        } catch (e) { toast.error('Failed to fetch logs'); }
    };

    const clearOldLogs = async () => {
        try {
            const res = await api.delete('/logs/clear');
            toast.success(res.data.message);
            fetchAll();
        } catch (e) { toast.error('Failed to clear logs'); }
    };

    const levelColors = { info: 'text-blue-400 bg-blue-400/10', warn: 'text-yellow-400 bg-yellow-400/10', error: 'text-red-400 bg-red-400/10', critical: 'text-red-600 bg-red-600/10' };

    if (loading) return <div className="page-container"><StatSkeleton /><TableSkeleton /></div>;

    return (
        <div className="page-container">
            <div className="page-header">
                <div><h1 className="text-2xl lg:text-3xl font-bold flex items-center gap-3"><HiOutlineServer className="w-8 h-8 text-primary-400" /> System Health</h1>
                    <p className="text-dark-400 mt-1">Server monitoring and data integrity logs</p></div>
                <button onClick={fetchAll} className="glass-button-secondary text-sm py-2 px-3"><HiOutlineRefresh className="w-4 h-4" /></button>
            </div>

            {health && (<>
                {/* Status Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
                        <div className="flex items-center gap-3 mb-2"><HiOutlineClock className="w-8 h-8 text-primary-400" /><div><p className="text-xs text-dark-400">Uptime</p><p className="text-lg font-bold">{health.server.uptimeFormatted}</p></div></div>
                        <p className="text-xs text-dark-500">Node {health.server.nodeVersion}</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
                        <div className="flex items-center gap-3 mb-2"><HiOutlineDatabase className="w-8 h-8 text-green-400" /><div><p className="text-xs text-dark-400">Database</p><p className="text-lg font-bold capitalize">{health.database.status}</p></div></div>
                        <p className="text-xs text-dark-500">{health.database.name}</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-5">
                        <div className="flex items-center gap-3 mb-2"><HiOutlineCheckCircle className="w-8 h-8 text-green-400" /><div><p className="text-xs text-dark-400">API Success Rate</p><p className="text-lg font-bold">{health.api.successRate}%</p></div></div>
                        <p className="text-xs text-dark-500">{health.api.successes24h} ok / {health.api.failures24h} fail (24h)</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-5">
                        <div className="flex items-center gap-3 mb-2"><HiOutlineClock className="w-8 h-8 text-yellow-400" /><div><p className="text-xs text-dark-400">Last Cron</p><p className="text-lg font-bold">{health.cron.lastExecution ? formatDateTime(health.cron.lastExecution) : 'Never'}</p></div></div>
                        <p className="text-xs text-dark-500">{health.cron.lastDuration}ms, {health.cron.successCount} runs</p>
                    </motion.div>
                </div>

                {/* Memory & API Response */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div className="glass-card p-5">
                        <h4 className="text-sm font-semibold mb-3">Memory Usage</h4>
                        <div className="w-full bg-white/5 rounded-full h-3 mb-2"><div className="h-3 rounded-full bg-gradient-to-r from-primary-500 to-purple-500" style={{ width: `${health.server.memory.usagePercent}%` }} /></div>
                        <p className="text-xs text-dark-400">{Math.round(health.server.memory.used / 1024 / 1024)} MB / {Math.round(health.server.memory.total / 1024 / 1024)} MB ({health.server.memory.usagePercent}%)</p>
                    </div>
                    <div className="glass-card p-5">
                        <h4 className="text-sm font-semibold mb-3">API Response Time (24h)</h4>
                        <div className="grid grid-cols-3 gap-3 text-center">
                            <div><p className="text-xs text-dark-400">Avg</p><p className="text-lg font-bold text-primary-400">{Math.round(health.api.responseTime?.avg || 0)}ms</p></div>
                            <div><p className="text-xs text-dark-400">Min</p><p className="text-lg font-bold text-green-400">{Math.round(health.api.responseTime?.min || 0)}ms</p></div>
                            <div><p className="text-xs text-dark-400">Max</p><p className="text-lg font-bold text-red-400">{Math.round(health.api.responseTime?.max || 0)}ms</p></div>
                        </div>
                    </div>
                </div>
            </>)}

            {/* Log Stats */}
            {logStats && (
                <div className="glass-card p-5">
                    <h4 className="text-sm font-semibold mb-2">Log Summary — {logStats.totalLogs} total, {logStats.errorsToday} errors today</h4>
                </div>
            )}

            {/* Logs Table */}
            <div className="glass-card overflow-hidden">
                <div className="p-5 border-b border-white/5 flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold">System Logs</h3>
                    <select value={logFilter.type} onChange={e => setLogFilter({ ...logFilter, type: e.target.value })} className="glass-input text-xs py-1.5 ml-auto">
                        <option value="">All Types</option>
                        {['cron_execution', 'api_failure', 'api_success', 'error', 'auth_failure', 'system_event'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <select value={logFilter.level} onChange={e => setLogFilter({ ...logFilter, level: e.target.value })} className="glass-input text-xs py-1.5">
                        <option value="">All Levels</option>
                        {['info', 'warn', 'error', 'critical'].map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                    <button onClick={fetchLogs} className="glass-button-secondary text-xs py-1.5 px-3">Filter</button>
                    <button onClick={clearOldLogs} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"><HiOutlineTrash className="w-3 h-3" /> Clear 7d+</button>
                </div>
                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                    <table className="w-full">
                        <thead><tr className="border-b border-white/5 sticky top-0 bg-dark-900">
                            {['Time', 'Type', 'Level', 'Source', 'Message'].map(h => <th key={h} className="text-left px-4 py-2 text-xs font-semibold text-dark-400 uppercase">{h}</th>)}
                        </tr></thead>
                        <tbody>
                            {logs.map(log => (
                                <tr key={log._id} className="border-b border-white/5 hover:bg-white/5">
                                    <td className="px-4 py-2 text-xs text-dark-400 whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                                    <td className="px-4 py-2"><span className="text-xs font-mono px-2 py-0.5 rounded bg-white/5">{log.type}</span></td>
                                    <td className="px-4 py-2"><span className={`text-xs px-2 py-0.5 rounded font-semibold ${levelColors[log.level] || ''}`}>{log.level}</span></td>
                                    <td className="px-4 py-2 text-xs text-dark-300">{log.source}</td>
                                    <td className="px-4 py-2 text-xs text-dark-300 max-w-xs truncate">{log.message}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
