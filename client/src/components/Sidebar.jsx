import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import {
    HiOutlineChartBar, HiOutlineDocumentReport, HiOutlineHome, HiOutlineLogout, HiOutlineX,
    HiOutlineMap, HiOutlineTrendingUp, HiOutlineSwitchHorizontal, HiOutlineServer,
    HiOutlineBell, HiOutlineEye, HiOutlineAdjustments
} from 'react-icons/hi';

export default function Sidebar({ isOpen, onClose }) {
    const { user, logout } = useAuth();
    const { highContrast, setHighContrast, largeText, setLargeText } = useAccessibility();
    const navigate = useNavigate();
    const handleLogout = () => { logout(); navigate('/login'); };
    const isAdmin = user?.role === 'admin';

    const navItems = [
        { to: isAdmin ? '/admin' : '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
        { to: '/map', icon: HiOutlineMap, label: 'Live Map' },
        { to: '/compare', icon: HiOutlineSwitchHorizontal, label: 'Compare' },
        { to: '/analytics', icon: HiOutlineTrendingUp, label: 'Analytics' },
        { to: '/reports', icon: HiOutlineDocumentReport, label: 'Reports' },
        { to: '/notifications', icon: HiOutlineBell, label: 'Alerts' },
    ];
    if (isAdmin) navItems.push({ to: '/system-health', icon: HiOutlineServer, label: 'System Health' });

    const linkClasses = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive ? 'bg-primary-600/20 text-primary-400 border border-primary-500/20' : 'text-dark-300 hover:bg-white/5 hover:text-white'}`;

    return (
        <>
            <AnimatePresence>
                {isOpen && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/60 z-40 lg:hidden" />)}
            </AnimatePresence>
            <motion.aside className={`fixed lg:static inset-y-0 left-0 z-50 w-72 glass-sidebar flex flex-col transform lg:transform-none transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                <div className="p-6 border-b border-white/5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/25">
                                <HiOutlineChartBar className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold gradient-text">AirQuality</h1>
                                <p className="text-[10px] text-dark-400 uppercase tracking-widest">Enterprise SaaS</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="lg:hidden p-1 rounded-lg hover:bg-white/10" aria-label="Close menu"><HiOutlineX className="w-5 h-5" /></button>
                    </div>
                </div>
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto" role="navigation" aria-label="Main navigation">
                    <p className="px-4 py-2 text-xs font-semibold text-dark-500 uppercase tracking-wider">Menu</p>
                    {navItems.map(item => (
                        <NavLink key={item.to} to={item.to} className={linkClasses} onClick={onClose} aria-label={item.label}>
                            <item.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            <span className="font-medium">{item.label}</span>
                        </NavLink>
                    ))}

                    {/* Accessibility */}
                    <p className="px-4 pt-4 pb-2 text-xs font-semibold text-dark-500 uppercase tracking-wider">Accessibility</p>
                    <div className="space-y-1 px-2">
                        <button onClick={() => setHighContrast(!highContrast)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm ${highContrast ? 'bg-yellow-500/10 text-yellow-400' : 'text-dark-400 hover:bg-white/5'}`} aria-pressed={highContrast} aria-label="Toggle high contrast mode">
                            <HiOutlineEye className="w-4 h-4" /> High Contrast {highContrast && '✓'}
                        </button>
                        <button onClick={() => setLargeText(!largeText)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm ${largeText ? 'bg-blue-500/10 text-blue-400' : 'text-dark-400 hover:bg-white/5'}`} aria-pressed={largeText} aria-label="Toggle large text mode">
                            <HiOutlineAdjustments className="w-4 h-4" /> Large Text {largeText && '✓'}
                        </button>
                    </div>
                </nav>
                <div className="p-4 border-t border-white/5">
                    <div className="glass-card p-4 space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-sm font-bold" aria-hidden="true">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
                            <div className="flex-1 min-w-0"><p className="text-sm font-semibold truncate">{user?.name}</p><p className="text-xs text-dark-400 truncate">{user?.email}</p></div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-lg inline-block ${isAdmin ? 'bg-primary-500/20 text-primary-400' : 'bg-green-500/20 text-green-400'}`}>{isAdmin ? '👑 Admin' : '👤 User'}</span>
                        <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors text-sm" aria-label="Sign out">
                            <HiOutlineLogout className="w-4 h-4" /> Sign Out
                        </button>
                    </div>
                </div>
            </motion.aside>
        </>
    );
}
