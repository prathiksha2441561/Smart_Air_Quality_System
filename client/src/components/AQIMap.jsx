import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { getAQIColor } from '../utils/helpers';
import AQIGauge from './AQIGauge';
import 'leaflet/dist/leaflet.css';

function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => { if (center) map.setView(center, map.getZoom()); }, [center]);
    return null;
}

export default function AQIMap({ data = [], onCityClick, selectedCity }) {
    const center = [14.5, 76.5]; // Karnataka center

    return (
        <div className="glass-card overflow-hidden rounded-2xl" style={{ height: 420 }}>
            <MapContainer center={center} zoom={7} scrollWheelZoom={true}
                style={{ height: '100%', width: '100%', background: '#0f172a' }}>
                <TileLayer
                    attribution='&copy; <a href="https://carto.com">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />
                {data.map((item, idx) => (
                    <CircleMarker
                        key={idx}
                        center={[item.lat, item.lng]}
                        radius={item.city === selectedCity ? 18 : 14}
                        pathOptions={{
                            fillColor: getAQIColor(item.aqi),
                            fillOpacity: 0.8,
                            color: item.city === selectedCity ? '#fff' : getAQIColor(item.aqi),
                            weight: item.city === selectedCity ? 3 : 1.5,
                        }}
                        eventHandlers={{ click: () => onCityClick && onCityClick(item) }}
                    >
                        <Popup>
                            <div className="text-center min-w-[140px]">
                                <h3 className="font-bold text-sm mb-1">{item.city}</h3>
                                <div className="text-2xl font-black" style={{ color: getAQIColor(item.aqi) }}>{item.aqi}</div>
                                <p className="text-xs text-gray-500 mt-1">PM2.5: {item.pm25?.toFixed(1)} | PM10: {item.pm10?.toFixed(1)}</p>
                                {item.temperature && <p className="text-xs text-gray-500">{item.temperature?.toFixed(1)}°C | {item.humidity?.toFixed(0)}%</p>}
                            </div>
                        </Popup>
                    </CircleMarker>
                ))}
            </MapContainer>
        </div>
    );
}
