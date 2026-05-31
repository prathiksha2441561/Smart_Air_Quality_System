import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineChartBar } from 'react-icons/hi';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = await login(email, password);
            toast.success(`Welcome back, ${user.name}!`);
            navigate(user.role === 'admin' ? '/admin' : '/dashboard');
        } catch (error) {
            const msg = error.response?.data?.error || 'Login failed';
            const status = error.response?.status;
            if (status === 423) toast.error(msg, { duration: 6000, icon: '🔒' });
            else toast.error(msg);
        } finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950" />
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="glass-card w-full max-w-md p-8 relative z-10">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 mx-auto flex items-center justify-center mb-4 shadow-xl shadow-primary-500/20">
                        <HiOutlineChartBar className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold gradient-text">Welcome Back</h2>
                    <p className="text-dark-400 text-sm mt-2">Sign in to your monitoring dashboard</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-1.5">Email</label>
                        <div className="relative">
                            <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400 w-5 h-5" />
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="glass-input w-full pl-10" placeholder="you@example.com" required />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-1.5">Password</label>
                        <div className="relative">
                            <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400 w-5 h-5" />
                            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="glass-input w-full pl-10" placeholder="••••••••" required />
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="glass-button w-full py-3 text-sm font-semibold">
                        {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" /> : 'Sign In'}
                    </button>
                </form>
                <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-xs text-dark-400 font-semibold mb-2">Demo Credentials</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                        <div><p className="text-dark-500">Admin</p><p className="text-dark-300 font-mono">admin@airquality.com</p><p className="text-dark-400 font-mono">Admin@123</p></div>
                        <div><p className="text-dark-500">User</p><p className="text-dark-300 font-mono">john@example.com</p><p className="text-dark-400 font-mono">User@1234</p></div>
                    </div>
                </div>
                <p className="text-center text-sm text-dark-400 mt-6">No account? <Link to="/register" className="text-primary-400 hover:text-primary-300 font-semibold">Register</Link></p>
            </motion.div>
        </div>
    );
}
