import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineChartBar, HiOutlineShieldCheck, HiOutlineBell, HiOutlineGlobe } from 'react-icons/hi';

const features = [
    { icon: HiOutlineChartBar, title: 'Real-Time Monitoring', desc: 'Track air quality indices across multiple locations with live sensor data updates.' },
    { icon: HiOutlineShieldCheck, title: 'Health Insights', desc: 'Get personalized health recommendations based on current AQI levels in your area.' },
    { icon: HiOutlineBell, title: 'Smart Alerts', desc: 'Receive instant notifications when air quality deteriorates beyond safe thresholds.' },
    { icon: HiOutlineGlobe, title: 'Multi-Sensor Network', desc: 'Monitor data from indoor, outdoor, and industrial sensors across the city.' },
];

export default function Landing() {
    return (
        <div className="min-h-screen bg-dark-950 overflow-hidden">
            {/* Background Effects */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
                <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] bg-primary-500/5 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2" />
            </div>

            {/* Navbar */}
            <nav className="relative z-10 flex items-center justify-between px-6 lg:px-12 py-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/25">
                        <HiOutlineChartBar className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-bold gradient-text">AirQuality Monitor</span>
                </div>
                <div className="flex items-center gap-4">
                    <Link to="/login" className="text-dark-300 hover:text-white transition-colors font-medium">
                        Sign In
                    </Link>
                    <Link to="/register" className="glass-button text-sm py-2 px-5">
                        Get Started
                    </Link>
                </div>
            </nav>

            {/* Hero */}
            <section className="relative z-10 flex flex-col items-center text-center px-6 pt-20 pb-32">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm font-medium mb-8">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        Live Monitoring Active
                    </div>
                    <h1 className="text-5xl lg:text-7xl font-black max-w-4xl leading-tight">
                        <span className="text-white">Breathe </span>
                        <span className="gradient-text">Smarter</span>
                        <br />
                        <span className="text-white">With Real-Time </span>
                        <span className="gradient-text">AQI Data</span>
                    </h1>
                    <p className="mt-6 text-lg text-dark-300 max-w-2xl mx-auto leading-relaxed">
                        Monitor air quality across your city in real-time. Get health recommendations,
                        track pollutant levels, and receive alerts when conditions change.
                    </p>
                    <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
                        <Link to="/register" className="glass-button text-lg px-8 py-4">
                            Start Monitoring →
                        </Link>
                        <Link to="/login" className="glass-button-secondary text-lg px-8 py-4">
                            View Dashboard
                        </Link>
                    </div>
                </motion.div>

                {/* AQI Preview Cards */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                    className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl w-full"
                >
                    {[
                        { label: 'Good', value: 42, color: '#00e400' },
                        { label: 'Moderate', value: 85, color: '#ffff00' },
                        { label: 'Unhealthy', value: 168, color: '#ff0000' },
                        { label: 'Hazardous', value: 320, color: '#7e0023' },
                    ].map((item, i) => (
                        <motion.div
                            key={item.label}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.6 + i * 0.1 }}
                            className="glass-card p-5 text-center"
                        >
                            <div className="text-3xl font-bold mb-1" style={{ color: item.color }}>
                                {item.value}
                            </div>
                            <div className="text-xs text-dark-400 uppercase tracking-wider">{item.label}</div>
                        </motion.div>
                    ))}
                </motion.div>
            </section>

            {/* Features */}
            <section className="relative z-10 px-6 lg:px-12 pb-32">
                <div className="max-w-6xl mx-auto">
                    <motion.h2
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="text-3xl lg:text-4xl font-bold text-center mb-16"
                    >
                        <span className="text-white">Why Choose </span>
                        <span className="gradient-text">AirQuality Monitor?</span>
                    </motion.h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feat, i) => (
                            <motion.div
                                key={feat.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="glass-card-hover p-6 text-center"
                            >
                                <div className="w-14 h-14 rounded-2xl bg-primary-500/10 flex items-center justify-center mx-auto mb-4">
                                    <feat.icon className="w-7 h-7 text-primary-400" />
                                </div>
                                <h3 className="text-lg font-semibold mb-2">{feat.title}</h3>
                                <p className="text-dark-400 text-sm leading-relaxed">{feat.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative z-10 border-t border-white/5 px-6 py-8 text-center text-dark-500 text-sm">
                <p>© 2024 Smart Air Quality Monitoring System. Built for PSD-II Project.</p>
            </footer>
        </div>
    );
}
