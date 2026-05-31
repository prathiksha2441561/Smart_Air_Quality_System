import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser, HiOutlineChartBar } from 'react-icons/hi';

export default function Register() {
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
        if (form.password.length < 8) return toast.error('Password must be at least 8 characters');
        if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password)) return toast.error('Password needs uppercase, lowercase, and number');
        setLoading(true);
        try {
            await register(form.name, form.email, form.password);
            toast.success('Account created!');
            navigate('/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.error || error.response?.data?.errors?.[0]?.msg || 'Registration failed');
        } finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950" />
            <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="glass-card w-full max-w-md p-8 relative z-10">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 mx-auto flex items-center justify-center mb-4 shadow-xl shadow-primary-500/20">
                        <HiOutlineChartBar className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold gradient-text">Create Account</h2>
                    <p className="text-dark-400 text-sm mt-2">Join the air quality monitoring platform</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div><label className="block text-sm font-medium text-dark-300 mb-1">Full Name</label>
                        <div className="relative"><HiOutlineUser className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400 w-5 h-5" />
                            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="glass-input w-full pl-10" placeholder="Your Name" required minLength={2} /></div></div>
                    <div><label className="block text-sm font-medium text-dark-300 mb-1">Email</label>
                        <div className="relative"><HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400 w-5 h-5" />
                            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="glass-input w-full pl-10" placeholder="you@example.com" required /></div></div>
                    <div><label className="block text-sm font-medium text-dark-300 mb-1">Password</label>
                        <div className="relative"><HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400 w-5 h-5" />
                            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="glass-input w-full pl-10" placeholder="Min 8 chars, Aa1" required /></div>
                        <p className="text-xs text-dark-500 mt-1">Must contain uppercase, lowercase, and number</p></div>
                    <div><label className="block text-sm font-medium text-dark-300 mb-1">Confirm Password</label>
                        <div className="relative"><HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400 w-5 h-5" />
                            <input type="password" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} className="glass-input w-full pl-10" placeholder="••••••••" required /></div></div>
                    <button type="submit" disabled={loading} className="glass-button w-full py-3 text-sm font-semibold">
                        {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" /> : 'Create Account'}
                    </button>
                </form>
                <p className="text-center text-sm text-dark-400 mt-6">Already have an account? <Link to="/login" className="text-primary-400 hover:text-primary-300 font-semibold">Sign In</Link></p>
            </motion.div>
        </div>
    );
}
