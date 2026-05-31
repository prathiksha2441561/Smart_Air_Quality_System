/**
 * AI-Based AQI Risk Classification
 * Automatic classification, trend detection, and severity scoring
 */

function classifyRisk(aqi) {
    if (aqi <= 50) return { level: 'Low', severity: 1, color: '#00e400', badge: 'safe', action: 'No action needed', healthImpact: 'Minimal to none' };
    if (aqi <= 100) return { level: 'Moderate', severity: 2, color: '#ffff00', badge: 'caution', action: 'Monitor sensitive groups', healthImpact: 'Slight irritation possible for sensitive individuals' };
    if (aqi <= 150) return { level: 'Elevated', severity: 3, color: '#ff7e00', badge: 'warning', action: 'Reduce outdoor activity for sensitive groups', healthImpact: 'Respiratory irritation for sensitive groups' };
    if (aqi <= 200) return { level: 'High', severity: 4, color: '#ff0000', badge: 'danger', action: 'Limit outdoor exposure for all', healthImpact: 'Increased respiratory and cardiovascular effects' };
    if (aqi <= 300) return { level: 'Severe', severity: 5, color: '#8f3f97', badge: 'severe', action: 'Avoid outdoor activity', healthImpact: 'Serious health effects for general population' };
    return { level: 'Critical', severity: 6, color: '#7e0023', badge: 'critical', action: 'Stay indoors, use air purifiers', healthImpact: 'Emergency health conditions likely' };
}

function detectTrend(currentAqi, previousAqi) {
    if (previousAqi === null || previousAqi === undefined) return { direction: 'stable', change: 0, indicator: '→', description: 'No previous data' };
    const change = currentAqi - previousAqi;
    const pctChange = previousAqi > 0 ? Math.round((change / previousAqi) * 100) : 0;
    if (change > 20) return { direction: 'increasing', change, pctChange, indicator: '↑↑', description: 'Rapidly worsening' };
    if (change > 5) return { direction: 'increasing', change, pctChange, indicator: '↑', description: 'Gradually worsening' };
    if (change < -20) return { direction: 'decreasing', change, pctChange, indicator: '↓↓', description: 'Rapidly improving' };
    if (change < -5) return { direction: 'decreasing', change, pctChange, indicator: '↓', description: 'Gradually improving' };
    return { direction: 'stable', change, pctChange, indicator: '→', description: 'Stable conditions' };
}

function generateRiskReport(cityData) {
    const risk = classifyRisk(cityData.aqi);
    const trend = detectTrend(cityData.aqi, cityData.previousAqi);
    return {
        city: cityData.city,
        aqi: cityData.aqi,
        risk,
        trend,
        overallScore: Math.min(10, Math.round((risk.severity + (trend.direction === 'increasing' ? 1 : 0)) * 1.5)),
        timestamp: new Date(),
    };
}

module.exports = { classifyRisk, detectTrend, generateRiskReport };
