/**
 * AQI Calculation based on US EPA Standard
 * Converts pollutant concentrations to AQI values
 */

const breakpoints = {
    pm25: [
        { low: 0, high: 12.0, aqiLow: 0, aqiHigh: 50 },
        { low: 12.1, high: 35.4, aqiLow: 51, aqiHigh: 100 },
        { low: 35.5, high: 55.4, aqiLow: 101, aqiHigh: 150 },
        { low: 55.5, high: 150.4, aqiLow: 151, aqiHigh: 200 },
        { low: 150.5, high: 250.4, aqiLow: 201, aqiHigh: 300 },
        { low: 250.5, high: 500.4, aqiLow: 301, aqiHigh: 500 },
    ],
    pm10: [
        { low: 0, high: 54, aqiLow: 0, aqiHigh: 50 },
        { low: 55, high: 154, aqiLow: 51, aqiHigh: 100 },
        { low: 155, high: 254, aqiLow: 101, aqiHigh: 150 },
        { low: 255, high: 354, aqiLow: 151, aqiHigh: 200 },
        { low: 355, high: 424, aqiLow: 201, aqiHigh: 300 },
        { low: 425, high: 604, aqiLow: 301, aqiHigh: 500 },
    ],
    o3: [
        { low: 0, high: 54, aqiLow: 0, aqiHigh: 50 },
        { low: 55, high: 70, aqiLow: 51, aqiHigh: 100 },
        { low: 71, high: 85, aqiLow: 101, aqiHigh: 150 },
        { low: 86, high: 105, aqiLow: 151, aqiHigh: 200 },
        { low: 106, high: 200, aqiLow: 201, aqiHigh: 300 },
    ],
    no2: [
        { low: 0, high: 53, aqiLow: 0, aqiHigh: 50 },
        { low: 54, high: 100, aqiLow: 51, aqiHigh: 100 },
        { low: 101, high: 360, aqiLow: 101, aqiHigh: 150 },
        { low: 361, high: 649, aqiLow: 151, aqiHigh: 200 },
        { low: 650, high: 1249, aqiLow: 201, aqiHigh: 300 },
        { low: 1250, high: 2049, aqiLow: 301, aqiHigh: 500 },
    ],
    so2: [
        { low: 0, high: 35, aqiLow: 0, aqiHigh: 50 },
        { low: 36, high: 75, aqiLow: 51, aqiHigh: 100 },
        { low: 76, high: 185, aqiLow: 101, aqiHigh: 150 },
        { low: 186, high: 304, aqiLow: 151, aqiHigh: 200 },
        { low: 305, high: 604, aqiLow: 201, aqiHigh: 300 },
        { low: 605, high: 1004, aqiLow: 301, aqiHigh: 500 },
    ],
    co: [
        { low: 0, high: 4.4, aqiLow: 0, aqiHigh: 50 },
        { low: 4.5, high: 9.4, aqiLow: 51, aqiHigh: 100 },
        { low: 9.5, high: 12.4, aqiLow: 101, aqiHigh: 150 },
        { low: 12.5, high: 15.4, aqiLow: 151, aqiHigh: 200 },
        { low: 15.5, high: 30.4, aqiLow: 201, aqiHigh: 300 },
        { low: 30.5, high: 50.4, aqiLow: 301, aqiHigh: 500 },
    ],
};

function calculateSubIndex(concentration, pollutant) {
    const bps = breakpoints[pollutant];
    if (!bps) return 0;
    for (const bp of bps) {
        if (concentration >= bp.low && concentration <= bp.high) {
            return Math.round(
                ((bp.aqiHigh - bp.aqiLow) / (bp.high - bp.low)) * (concentration - bp.low) + bp.aqiLow
            );
        }
    }
    return concentration > bps[bps.length - 1].high ? 500 : 0;
}

function calculateAQI(data) {
    const subIndices = {
        pm25: calculateSubIndex(data.pm25 || 0, 'pm25'),
        pm10: calculateSubIndex(data.pm10 || 0, 'pm10'),
        o3: calculateSubIndex(data.o3 || 0, 'o3'),
        no2: calculateSubIndex(data.no2 || 0, 'no2'),
        so2: calculateSubIndex(data.so2 || 0, 'so2'),
        co: calculateSubIndex(data.co || 0, 'co'),
    };

    let maxAqi = 0;
    let dominant = 'pm25';
    for (const [pollutant, value] of Object.entries(subIndices)) {
        if (value > maxAqi) {
            maxAqi = value;
            dominant = pollutant;
        }
    }

    return { aqi: maxAqi, dominantPollutant: dominant };
}

function getAQICategory(aqi) {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
}

function getHealthSuggestions(aqi) {
    if (aqi <= 50) {
        return {
            level: 'Good',
            color: '#00e400',
            message: 'Air quality is satisfactory, and air pollution poses little or no risk.',
            advice: [
                'Enjoy outdoor activities',
                'Open windows for fresh air',
                'Great day for exercising outside',
            ],
        };
    }
    if (aqi <= 100) {
        return {
            level: 'Moderate',
            color: '#ffff00',
            message: 'Air quality is acceptable. However, there may be a risk for some people.',
            advice: [
                'Unusually sensitive people should consider reducing prolonged outdoor exertion',
                'Keep windows partially open',
                'Monitor air quality if you have respiratory conditions',
            ],
        };
    }
    if (aqi <= 150) {
        return {
            level: 'Unhealthy for Sensitive Groups',
            color: '#ff7e00',
            message: 'Members of sensitive groups may experience health effects.',
            advice: [
                'Sensitive groups should reduce prolonged outdoor exertion',
                'Keep windows closed',
                'Consider using air purifiers indoors',
                'Wear a mask if going outside',
            ],
        };
    }
    if (aqi <= 200) {
        return {
            level: 'Unhealthy',
            color: '#ff0000',
            message: 'Everyone may begin to experience health effects.',
            advice: [
                'Avoid prolonged outdoor exertion',
                'Keep windows and doors closed',
                'Use air purifiers',
                'Wear N95 masks outdoors',
                'Stay hydrated',
            ],
        };
    }
    if (aqi <= 300) {
        return {
            level: 'Very Unhealthy',
            color: '#8f3f97',
            message: 'Health warnings of emergency conditions.',
            advice: [
                'Avoid all outdoor activities',
                'Keep all windows sealed',
                'Run air purifiers on maximum',
                'Seek medical attention if feeling unwell',
                'Stay indoors as much as possible',
            ],
        };
    }
    return {
        level: 'Hazardous',
        color: '#7e0023',
        message: 'Health alert: everyone may experience serious health effects.',
        advice: [
            'Remain indoors',
            'Seal all windows and doors',
            'Use air purifiers at maximum capacity',
            'Avoid any physical exertion',
            'Seek medical attention immediately if experiencing symptoms',
            'Consider evacuation if possible',
        ],
    };
}

module.exports = { calculateAQI, getAQICategory, getHealthSuggestions, calculateSubIndex };
