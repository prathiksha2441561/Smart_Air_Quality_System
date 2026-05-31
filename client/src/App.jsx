import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import { AccessibilityProvider } from './context/AccessibilityContext';
import Layout from './components/Layout';
import LoadingScreen from './components/LoadingScreen';

const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const UserDashboard = lazy(() => import('./pages/UserDashboard'));
const SensorDetails = lazy(() => import('./pages/SensorDetails'));
const Reports = lazy(() => import('./pages/Reports'));
const LiveMap = lazy(() => import('./pages/LiveMap'));
const Analytics = lazy(() => import('./pages/Analytics'));
const CityComparison = lazy(() => import('./pages/CityComparison'));
const SystemHealth = lazy(() => import('./pages/SystemHealth'));
const NotificationSettings = lazy(() => import('./pages/NotificationSettings'));

function ProtectedRoute({ children, adminOnly = false }) {
    const { user, loading } = useAuth();
    if (loading) return <LoadingScreen />;
    if (!user) return <Navigate to="/login" />;
    if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" />;
    return children;
}

export default function App() {
    const { user, loading } = useAuth();
    if (loading) return <LoadingScreen />;

    return (
        <AccessibilityProvider>
            <Toaster position="top-right" toastOptions={{ duration: 4000, style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' } }} />
            <Suspense fallback={<LoadingScreen />}>
                <Routes>
                    <Route path="/" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : <Landing />} />
                    <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : <Login />} />
                    <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
                    <Route path="/admin" element={<ProtectedRoute adminOnly><Layout><AdminDashboard /></Layout></ProtectedRoute>} />
                    <Route path="/dashboard" element={<ProtectedRoute><Layout><UserDashboard /></Layout></ProtectedRoute>} />
                    <Route path="/sensors/:id" element={<ProtectedRoute><Layout><SensorDetails /></Layout></ProtectedRoute>} />
                    <Route path="/reports" element={<ProtectedRoute><Layout><Reports /></Layout></ProtectedRoute>} />
                    <Route path="/map" element={<ProtectedRoute><Layout><LiveMap /></Layout></ProtectedRoute>} />
                    <Route path="/analytics" element={<ProtectedRoute><Layout><Analytics /></Layout></ProtectedRoute>} />
                    <Route path="/compare" element={<ProtectedRoute><Layout><CityComparison /></Layout></ProtectedRoute>} />
                    <Route path="/system-health" element={<ProtectedRoute adminOnly><Layout><SystemHealth /></Layout></ProtectedRoute>} />
                    <Route path="/notifications" element={<ProtectedRoute><Layout><NotificationSettings /></Layout></ProtectedRoute>} />
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </Suspense>
        </AccessibilityProvider>
    );
}
