import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import toast from 'react-hot-toast';
import AQIMap from '../components/AQIMap';
import AQIGauge from '../components/AQIGauge';
import { getAQIColor, getAQIBgClass, formatDateTime } from '../utils/helpers';
import { CardSkeleton } from '../components/Skeletons';
import { HiOutlineRefresh, HiOutlineLocationMarker, HiOutlineHeart } from 'react-icons/hi';

export default function LiveMap() {
    const [liveData, setLiveData] = useState([]);
    const [selectedCity, setSelectedCity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);

    useEffect(() => { fetchLive(); }, []);

    const fetchLive = async () => {
        try {
            const res = await api.get('/live-aqi/latest');
            setLiveData(res.data.data);
            setLastUpdated(res.data.lastUpdated);
            if (res.data.data.length > 0 && !selectedCity) setSelectedCity(res.data.data[0]);
        } catch (e) { toast.error('Failed to fetch live data'); }
        finally { setLoading(false); }
    };

    const getHealth = (aqi) => {
        if (aqi <= 50) return { msg: 'Air quality is satisfactory.', advice: ['Enjoy outdoor activities', 'Great for exercise'] };
        if (aqi <= 100) return { msg: 'Acceptable air quality.', advice: ['Sensitive people should limit outdoor time', 'Monitor if respiratory issues'] };
        if (aqi <= 150) return { msg: 'Unhealthy for sensitive groups.', advice: ['Reduce outdoor exertion', 'Use air purifiers', 'Wear mask outdoors'] };
        if (aqi <= 200) return { msg: 'Unhealthy for everyone.', advice: ['Avoid outdoor activities', 'Keep windows closed', 'Use N95 mask'] };
        if (aqi <= 300) return { msg: 'Very unhealthy conditions.', advice: ['Stay indoors', 'Run air purifiers', 'Seek medical help if unwell'] };
        return { msg: 'Hazardous! Health emergency.', advice: ['Remain indoors', 'Seal windows', 'Evacuate if possible'] };
    };

    if (loading) return <div className="page-container"><CardSkeleton count={5} /></div>;

    const health = selectedCity ? getHealth(selectedCity.aqi) : null;

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold">Karnataka Live AQI Map</h1>
                    <p className="text-dark-400 mt-1">Real-time air quality from WAQI API</p>
                </div>
                <div className="flex items-center gap-3">
                    {lastUpdated && <span className="text-xs text-dark-400">Updated: {formatDateTime(lastUpdated)}</span>}
                    <button onClick={fetchLive} className="glass-button-secondary text-sm py-2 px-3 flex items-center gap-1">
                        <HiOutlineRefresh className="w-4 h-4" /> Refresh
                    </button>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Map */}
                <div className="lg:col-span-2">
                    <AQIMap data={liveData} onCityClick={setSelectedCity} selectedCity={selectedCity?.city} />
                </div>

                {/* Selected City Detail */}
                <div className="space-y-4">
                    {selectedCity && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 text-center">
                            <h3 className="text-lg font-semibold flex items-center justify-center gap-2">
                                <HiOutlineLocationMarker className="w-5 h-5 text-primary-400" />
                                {selectedCity.city}
                            </h3>
                            <p className="text-xs text-dark-400 mb-4">{selectedCity.state}</p>
                            <AQIGauge value={selectedCity.aqi} size={160} />
                            <div className="grid grid-cols-3 gap-2 mt-4">
                                {[
                                    { label: 'PM2.5', val: selectedCity.pm25?.toFixed(1) },
                                    { label: 'PM10', val: selectedCity.pm10?.toFixed(1) },
                                    { label: 'O₃', val: selectedCity.o3?.toFixed(1) },
                                    { label: 'NO₂', val: selectedCity.no2?.toFixed(1) },
                                    { label: 'SO₂', val: selectedCity.so2?.toFixed(1) },
                                    { label: 'CO', val: selectedCity.co?.toFixed(1) },
                                ].map(p => (
                                    <div key={p.label} className="p-2 rounded-lg bg-white/5 text-center">
                                        <p className="text-[10px] text-dark-400">{p.label}</p>
                                        <p className="text-sm font-semibold">{p.val}</p>
                                    </div>
                                ))}
                            </div>
                            {selectedCity.temperature && (
                                <div className="flex justify-center gap-4 mt-3 text-sm text-dark-300">
                                    <span>{selectedCity.temperature?.toFixed(1)}°C</span>
                                    <span>{selectedCity.humidity?.toFixed(0)}% humidity</span>
                                </div>
                            )}
                            <p className="text-[10px] text-dark-500 mt-2">Source: {selectedCity.sourceAPI}</p>
                        </motion.div>
                    )}

                    {health && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-5">
                            <h4 className="text-sm font-semibold flex items-center gap-2 mb-2">
                                <HiOutlineHeart className="w-4 h-4 text-pink-400" /> Health Advisory
                            </h4>
                            <p className="text-xs text-dark-300 mb-3">{health.msg}</p>
                            <div className="space-y-1.5">
                                {health.advice.map((a, i) => (
                                    <div key={i} className="flex items-start gap-2 text-xs text-dark-400">
                                        <span className="text-primary-400 mt-0.5">•</span> {a}
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* City Cards Row */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {liveData.map((d, i) => (
                    <motion.div key={d.city} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                        onClick={() => setSelectedCity(d)}
                        className={`glass-card-hover p-4 cursor-pointer text-center ${selectedCity?.city === d.city ? 'ring-2 ring-primary-500/50' : ''}`}>
                        <p className="text-sm font-semibold">{d.city}</p>
                        <p className="text-2xl font-bold mt-1" style={{ color: getAQIColor(d.aqi) }}>{d.aqi}</p>
                        <span className={`aqi-badge text-[9px] mt-1 inline-block ${getAQIBgClass(d.aqi)}`}>{d.aqi <= 50 ? 'Good' : d.aqi <= 100 ? 'Moderate' : d.aqi <= 150 ? 'Sensitive' : d.aqi <= 200 ? 'Unhealthy' : d.aqi <= 300 ? 'Very Bad' : 'Hazardous'}</span>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
