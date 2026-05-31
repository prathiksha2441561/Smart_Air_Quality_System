import { motion } from 'framer-motion';

export default function AQIGauge({ value = 0, size = 180 }) {
    const maxAqi = 500;
    const percentage = Math.min(value / maxAqi, 1);
    const angle = percentage * 270 - 135;
    const radius = size / 2 - 15;
    const circumference = Math.PI * radius * 1.5;
    const offset = circumference * (1 - percentage);

    const getColor = (aqi) => {
        if (aqi <= 50) return '#00e400';
        if (aqi <= 100) return '#ffff00';
        if (aqi <= 150) return '#ff7e00';
        if (aqi <= 200) return '#ff0000';
        if (aqi <= 300) return '#8f3f97';
        return '#7e0023';
    };

    const getLabel = (aqi) => {
        if (aqi <= 50) return 'Good';
        if (aqi <= 100) return 'Moderate';
        if (aqi <= 150) return 'Sensitive';
        if (aqi <= 200) return 'Unhealthy';
        if (aqi <= 300) return 'Very Unhealthy';
        return 'Hazardous';
    };

    const color = getColor(value);
    const cx = size / 2;
    const cy = size / 2;

    return (
        <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                {/* Background track */}
                <circle cx={cx} cy={cy} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12"
                    strokeDasharray={`${circumference} ${circumference * 0.33}`}
                    strokeLinecap="round" transform={`rotate(135 ${cx} ${cy})`} />
                {/* Colored arc */}
                <motion.circle cx={cx} cy={cy} r={radius} fill="none" stroke={color} strokeWidth="12"
                    strokeDasharray={`${circumference} ${circumference * 0.33}`}
                    strokeDashoffset={offset} strokeLinecap="round"
                    transform={`rotate(135 ${cx} ${cy})`}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                    style={{ filter: `drop-shadow(0 0 8px ${color}40)` }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.span className="text-4xl font-black" style={{ color }}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                    {value}
                </motion.span>
                <span className="text-xs text-dark-400 uppercase tracking-widest mt-1">{getLabel(value)}</span>
            </div>
        </div>
    );
}
