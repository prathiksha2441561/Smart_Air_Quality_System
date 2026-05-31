import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { HiOutlineBell, HiOutlineMail, HiOutlineDeviceMobile } from 'react-icons/hi';

const CITIES = ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi'];

export default function NotificationSettings() {
    const [prefs, setPrefs] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchPrefs(); }, []);

    const fetchPrefs = async () => {
        try { const res = await api.get('/notifications'); setPrefs(res.data.data); } catch (e) { toast.error('Failed to load preferences'); } finally { setLoading(false); }
    };

    const savePrefs = async () => {
        setSaving(true);
        try { const res = await api.put('/notifications', prefs); setPrefs(res.data.data); toast.success('Preferences saved!'); } catch (e) { toast.error('Failed to save'); } finally { setSaving(false); }
    };

    const testEmail = async () => {
        try { const res = await api.post('/notifications/test-email'); toast.success(res.data.message); } catch (e) { toast.error(e.response?.data?.error || 'Test failed'); }
    };

    const toggleCity = (city) => {
        const cities = prefs.alertCities.includes(city) ? prefs.alertCities.filter(c => c !== city) : [...prefs.alertCities, city];
        setPrefs({ ...prefs, alertCities: cities });
    };

    if (loading || !prefs) return <div className="page-container"><div className="glass-card p-8 animate-pulse"><div className="h-40 bg-white/5 rounded-lg" /></div></div>;

    return (
        <div className="page-container">
            <div className="page-header">
                <div><h1 className="text-2xl lg:text-3xl font-bold flex items-center gap-3"><HiOutlineBell className="w-8 h-8 text-primary-400" /> Notification Settings</h1>
                    <p className="text-dark-400 mt-1">Configure your AQI alert preferences</p></div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Main Toggle */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 space-y-6">
                    <div className="flex items-center justify-between">
                        <div><h3 className="font-semibold">Enable Notifications</h3><p className="text-xs text-dark-400">Receive alerts when AQI exceeds your threshold</p></div>
                        <button onClick={() => setPrefs({ ...prefs, enabled: !prefs.enabled })} className={`w-14 h-7 rounded-full transition-colors relative ${prefs.enabled ? 'bg-primary-500' : 'bg-white/10'}`}>
                            <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-transform ${prefs.enabled ? 'translate-x-8' : 'translate-x-1'}`} />
                        </button>
                    </div>

                    {/* Threshold */}
                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">AQI Alert Threshold: <span className="text-primary-400 font-bold">{prefs.aqiThreshold}</span></label>
                        <input type="range" min="0" max="500" value={prefs.aqiThreshold} onChange={e => setPrefs({ ...prefs, aqiThreshold: parseInt(e.target.value) })} className="w-full accent-primary-500" />
                        <div className="flex justify-between text-xs text-dark-500 mt-1"><span>0 (Good)</span><span>150 (Sensitive)</span><span>300 (Very Bad)</span><span>500</span></div>
                    </div>

                    {/* Channels */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-dark-300">Alert Channels</h4>
                        {[
                            { key: 'pushAlerts', icon: HiOutlineDeviceMobile, label: 'Push Notifications', desc: 'In-app real-time alerts' },
                            { key: 'emailAlerts', icon: HiOutlineMail, label: 'Email Alerts', desc: 'Simulated email notifications' },
                            { key: 'dailyDigest', icon: HiOutlineBell, label: 'Daily Digest', desc: 'Daily AQI summary' },
                        ].map(ch => (
                            <div key={ch.key} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                                <div className="flex items-center gap-3"><ch.icon className="w-5 h-5 text-dark-400" /><div><p className="text-sm font-medium">{ch.label}</p><p className="text-xs text-dark-500">{ch.desc}</p></div></div>
                                <button onClick={() => setPrefs({ ...prefs, [ch.key]: !prefs[ch.key] })} className={`w-12 h-6 rounded-full transition-colors relative ${prefs[ch.key] ? 'bg-primary-500' : 'bg-white/10'}`}>
                                    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${prefs[ch.key] ? 'translate-x-7' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* City Selection */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6 space-y-6">
                    <h3 className="font-semibold">Alert Cities</h3>
                    <p className="text-xs text-dark-400">Select which cities to monitor for AQI alerts</p>
                    <div className="space-y-2">
                        {CITIES.map(c => (
                            <button key={c} onClick={() => toggleCity(c)} className={`w-full flex items-center justify-between p-4 rounded-xl transition-all ${prefs.alertCities.includes(c) ? 'bg-primary-500/10 border border-primary-500/30' : 'bg-white/5 border border-transparent hover:bg-white/10'}`}>
                                <span className="font-medium">{c}</span>
                                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${prefs.alertCities.includes(c) ? 'bg-primary-500 border-primary-500' : 'border-dark-500'}`}>
                                    {prefs.alertCities.includes(c) && <span className="text-white text-xs">✓</span>}
                                </div>
                            </button>
                        ))}
                    </div>

                    {prefs.lastNotified && <p className="text-xs text-dark-500">Last notified: {new Date(prefs.lastNotified).toLocaleString()}</p>}

                    <div className="flex gap-3">
                        <button onClick={savePrefs} disabled={saving} className="glass-button flex-1 text-sm py-2.5">
                            {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" /> : 'Save Preferences'}
                        </button>
                        <button onClick={testEmail} className="glass-button-secondary text-sm px-4">Test Email</button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
