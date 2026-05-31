import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { getAQIColor, getAQIBgClass, getStatusColor, formatDateTime, formatNumber } from '../utils/helpers';
import { HiOutlineArrowLeft, HiOutlineLocationMarker, HiOutlineClock, HiOutlineChip } from 'react-icons/hi';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

export default function SensorDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [sensor, setSensor] = useState(null);
    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSensorData();
    }, [id]);

    const fetchSensorData = async () => {
        try {
            const [sensorRes, readingsRes] = await Promise.all([
                api.get(`/sensors/${id}`),
                api.get(`/air-quality/sensor/${id}?limit=100`),
            ]);
            setSensor(sensorRes.data.data);
            setReadings(readingsRes.data.data);
        } catch (error) {
            toast.error('Failed to load sensor data');
        } finally {
            setLoading(false);
        }
    };

    const latestReading = readings[0];

    const aqiChart = {
        labels: readings.slice(0, 30).map(d => new Date(d.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })).reverse(),
        datasets: [{
            label: 'AQI',
            data: readings.slice(0, 30).map(d => d.aqi).reverse(),
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99,102,241,0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 2,
        }],
    };

    const pollutantTrend = {
        labels: readings.slice(0, 20).map(d => new Date(d.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })).reverse(),
        datasets: [
            { label: 'PM2.5', data: readings.slice(0, 20).map(d => d.pm25).reverse(), borderColor: '#6366f1', backgroundColor: 'transparent', tension: 0.4, pointRadius: 2 },
            { label: 'PM10', data: readings.slice(0, 20).map(d => d.pm10).reverse(), borderColor: '#a855f7', backgroundColor: 'transparent', tension: 0.4, pointRadius: 2 },
            { label: 'O₃', data: readings.slice(0, 20).map(d => d.o3).reverse(), borderColor: '#22c55e', backgroundColor: 'transparent', tension: 0.4, pointRadius: 2 },
            { label: 'NO₂', data: readings.slice(0, 20).map(d => d.no2).reverse(), borderColor: '#f59e0b', backgroundColor: 'transparent', tension: 0.4, pointRadius: 2 },
        ],
    };

    if (loading) {
        return (
            <div className="page-container flex items-center justify-center min-h-screen">
                <div className="w-12 h-12 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (!sensor) {
        return (
            <div className="page-container">
                <p className="text-dark-400">Sensor not found.</p>
            </div>
        );
    }

    return (
        <div className="page-container">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors mb-4">
                <HiOutlineArrowLeft className="w-5 h-5" /> Back
            </button>

            {/* Sensor Header */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                            <HiOutlineChip className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">{sensor.name}</h1>
                            <div className="flex items-center gap-4 text-sm text-dark-400 mt-1">
                                <span className="flex items-center gap-1"><HiOutlineLocationMarker className="w-4 h-4" /> {sensor.location?.name}</span>
                                <span className="font-mono">{sensor.sensorId}</span>
                                <span className={`aqi-badge ${getStatusColor(sensor.status)}`}>{sensor.status}</span>
                            </div>
                        </div>
                    </div>
                    {latestReading && (
                        <div className="text-right">
                            <div className="text-4xl font-bold" style={{ color: getAQIColor(latestReading.aqi) }}>{latestReading.aqi}</div>
                            <span className={`aqi-badge ${getAQIBgClass(latestReading.aqi)}`}>{latestReading.category}</span>
                        </div>
                    )}
                </div>
            </motion.div>

            {/* Pollutant Stats */}
            {latestReading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
                    {[
                        { label: 'PM2.5', value: latestReading.pm25, unit: 'µg/m³' },
                        { label: 'PM10', value: latestReading.pm10, unit: 'µg/m³' },
                        { label: 'O₃', value: latestReading.o3, unit: 'ppb' },
                        { label: 'NO₂', value: latestReading.no2, unit: 'ppb' },
                        { label: 'SO₂', value: latestReading.so2, unit: 'ppb' },
                        { label: 'CO', value: latestReading.co, unit: 'ppm' },
                        { label: 'Temp', value: latestReading.temperature, unit: '°C' },
                        { label: 'Humidity', value: latestReading.humidity, unit: '%' },
                    ].map(item => (
                        <div key={item.label} className="glass-card p-4 text-center">
                            <p className="text-xs text-dark-400 mb-1">{item.label}</p>
                            <p className="text-lg font-bold">{formatNumber(item.value)}</p>
                            <p className="text-xs text-dark-500">{item.unit}</p>
                        </div>
                    ))}
                </motion.div>
            )}

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-4">AQI History</h3>
                    <div className="h-72">
                        <Line data={aqiChart} options={{
                            responsive: true, maintainAspectRatio: false,
                            scales: {
                                x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', maxTicksLimit: 8 } },
                                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } },
                            },
                            plugins: { legend: { display: false } },
                        }} />
                    </div>
                </motion.div>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-4">Pollutant Trends</h3>
                    <div className="h-72">
                        <Line data={pollutantTrend} options={{
                            responsive: true, maintainAspectRatio: false,
                            scales: {
                                x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', maxTicksLimit: 8 } },
                                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } },
                            },
                            plugins: { legend: { labels: { color: '#94a3b8', usePointStyle: true } } },
                        }} />
                    </div>
                </motion.div>
            </div>

            {/* Recent Readings Table */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="glass-card overflow-hidden">
                <div className="p-6 border-b border-white/5">
                    <h3 className="text-lg font-semibold">Recent Readings</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/5">
                                {['Time', 'AQI', 'Category', 'PM2.5', 'PM10', 'O₃', 'NO₂', 'Temp', 'Humidity'].map(h => (
                                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-dark-400 uppercase">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {readings.slice(0, 15).map((r) => (
                                <tr key={r._id} className="border-b border-white/5 hover:bg-white/5">
                                    <td className="px-4 py-3 text-sm text-dark-300">{formatDateTime(r.timestamp)}</td>
                                    <td className="px-4 py-3 text-sm font-bold" style={{ color: getAQIColor(r.aqi) }}>{r.aqi}</td>
                                    <td className="px-4 py-3"><span className={`aqi-badge text-[10px] ${getAQIBgClass(r.aqi)}`}>{r.category}</span></td>
                                    <td className="px-4 py-3 text-sm">{formatNumber(r.pm25)}</td>
                                    <td className="px-4 py-3 text-sm">{formatNumber(r.pm10)}</td>
                                    <td className="px-4 py-3 text-sm">{formatNumber(r.o3)}</td>
                                    <td className="px-4 py-3 text-sm">{formatNumber(r.no2)}</td>
                                    <td className="px-4 py-3 text-sm">{formatNumber(r.temperature)}</td>
                                    <td className="px-4 py-3 text-sm">{formatNumber(r.humidity)}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}
