export function getAQIColor(aqi) {
    if (aqi <= 50) return '#00e400';
    if (aqi <= 100) return '#ffff00';
    if (aqi <= 150) return '#ff7e00';
    if (aqi <= 200) return '#ff0000';
    if (aqi <= 300) return '#8f3f97';
    return '#7e0023';
}

export function getAQICategory(aqi) {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
}

export function getAQIBgClass(aqi) {
    if (aqi <= 50) return 'bg-green-500/20 text-green-400 border-green-500/30';
    if (aqi <= 100) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    if (aqi <= 150) return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    if (aqi <= 200) return 'bg-red-500/20 text-red-400 border-red-500/30';
    if (aqi <= 300) return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
    return 'bg-rose-900/20 text-rose-400 border-rose-900/30';
}

export function getSeverityColor(severity) {
    switch (severity) {
        case 'low': return 'bg-blue-500/20 text-blue-400';
        case 'medium': return 'bg-yellow-500/20 text-yellow-400';
        case 'high': return 'bg-orange-500/20 text-orange-400';
        case 'critical': return 'bg-red-500/20 text-red-400';
        default: return 'bg-gray-500/20 text-gray-400';
    }
}

export function getStatusColor(status) {
    switch (status) {
        case 'active': return 'bg-green-500/20 text-green-400';
        case 'inactive': return 'bg-red-500/20 text-red-400';
        case 'maintenance': return 'bg-yellow-500/20 text-yellow-400';
        default: return 'bg-gray-500/20 text-gray-400';
    }
}

export function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
    });
}

export function formatDateTime(date) {
    return new Date(date).toLocaleString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });
}

export function formatNumber(num, decimals = 1) {
    if (num === null || num === undefined) return 'N/A';
    return Number(num).toFixed(decimals);
}
