import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, MapPin, Navigation } from 'lucide-react';
import { Ambulance, RouteData } from '../types';

// Custom Ambulance Icon
const ambulanceIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div class="bg-rose-600 p-1.5 rounded-full border-2 border-white shadow-lg transform -rotate-45">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34"></path>
            <path d="M20 11.34V14a2 2 0 0 1-2 2h-2"></path>
            <circle cx="7" cy="16" r="2"></circle>
            <path d="M17 16h1a2 2 0 0 0 2-2v-2.66a2 2 0 0 0-.59-1.42l-2.42-2.41A2 2 0 0 0 15.58 7H14"></path>
            <circle cx="17" cy="16" r="2"></circle>
          </svg>
        </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

// Custom User Location Icon
const userIcon = L.divIcon({
  className: 'custom-user-icon',
  html: `<div class="bg-blue-500 w-4 h-4 rounded-full border-2 border-white shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-pulse"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

interface MapProps {
  position: [number, number];
  onPositionChange?: (pos: [number, number]) => void;
  ambulances?: Ambulance[];
  route?: RouteData | null;
  interactive?: boolean;
}

// Bounding box for Vale do São Francisco (Juazeiro/Petrolina region)
const maxBounds = L.latLngBounds(
  [-9.7, -40.8], // Southwest
  [-9.1, -40.2]  // Northeast
);

function MapUpdater({ position, route }: { position: [number, number], route?: RouteData | null }) {
  const map = useMap();
  
  useEffect(() => {
    if (route && route.coordinates.length > 0) {
      const bounds = L.latLngBounds(route.coordinates as L.LatLngExpression[]);
      map.fitBounds(bounds, { 
        padding: [50, 50], 
        animate: true,
        duration: 1
      });
    } else {
      // Only fly to if we are not already at that position to avoid animation loops
      const center = map.getCenter();
      const dist = Math.sqrt(Math.pow(center.lat - position[0], 2) + Math.pow(center.lng - position[1], 2));
      
      if (dist > 0.0001) {
        map.flyTo(position, map.getZoom() < 14 ? 14 : map.getZoom(), {
          animate: true,
          duration: 1
        });
      }
    }
  }, [position, route, map]);
  
  return null;
}

export const MapComponent: React.FC<MapProps> = ({ 
  position, 
  onPositionChange, 
  ambulances = [], 
  route = null,
  interactive = true 
}) => {
  const [address, setAddress] = useState<string>('Buscando localização...');

  useEffect(() => {
    if (!interactive) return;
    const fetchAddress = async () => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position[0]}&lon=${position[1]}`);
        const data = await res.json();
        setAddress(data.display_name?.split(',').slice(0, 3).join(',') || 'Juazeiro, BA');
      } catch (err) {
        setAddress('Localização em Vale do São Francisco');
      }
    };
    
    // Add small delay to avoid too many API calls while dragging map
    const timeout = setTimeout(() => {
      fetchAddress();
    }, 500);
    
    return () => clearTimeout(timeout);
  }, [position, interactive]);

  const LocationEvents = () => {
    useMapEvents({
      click(e) {
        if (interactive && onPositionChange) {
          onPositionChange([e.latlng.lat, e.latlng.lng]);
        }
      },
    });
    return null;
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((p) => {
        if (onPositionChange) {
          // Check if within bounds
          if (maxBounds.contains([p.coords.latitude, p.coords.longitude])) {
             onPositionChange([p.coords.latitude, p.coords.longitude]);
          } else {
             alert('Sua localização atual está fora da área de cobertura do SAMU Vale do São Francisco.');
          }
        }
      });
    }
  };

  return (
    <div className="relative w-full h-full min-h-[300px] flex-1 rounded-3xl overflow-hidden border border-white/10 group shadow-2xl bg-neutral-900">
      <MapContainer 
        center={position} 
        zoom={15} 
        zoomControl={false}
        maxBounds={maxBounds}
        maxBoundsViscosity={1.0}
        minZoom={11}
        className="w-full h-full z-0"
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        />
        
        {interactive && <LocationEvents />}
        <MapUpdater position={position} route={route} />

        {/* User Location Marker */}
        <Marker key="user-location" position={position} icon={userIcon} />

        {/* Ambulances */}
        {ambulances.map((amb) => (
          <Marker 
            key={amb.id} 
            position={[amb.location.latitude, amb.location.longitude]}
            icon={ambulanceIcon}
          >
            <Popup className="custom-popup" closeButton={false}>
              <div className="p-2 text-black font-sans text-center">
                <p className="font-bold text-sm">SAMU {amb.plate}</p>
                <p className="text-[10px] text-neutral-500 uppercase font-bold">{amb.type === 'USA' ? 'Suporte Avançado' : 'Suporte Básico'}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Route Polyline */}
        {route && (
          <Polyline 
            positions={route.coordinates} 
            color="#f43f5e" 
            weight={5} 
            opacity={0.8}
            lineJoin="round"
          />
        )}
      </MapContainer>

      {/* Overlays */}
      {interactive && (
        <div className="absolute bottom-6 left-6 right-6 z-10 pointer-events-none">
          <div className="bg-neutral-900/90 backdrop-blur-xl p-4 rounded-2xl border border-white/10 flex items-center gap-4 shadow-2xl pointer-events-auto">
            <div className="bg-rose-500/20 p-3 rounded-xl border border-rose-500/30">
              <MapPin className="w-6 h-6 text-rose-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] uppercase font-bold text-white/40 tracking-widest mb-0.5">Endereço de Emergência</p>
              <p className="text-sm font-semibold truncate text-white/90">{address}</p>
            </div>
          </div>
        </div>
      )}

      {interactive && (
        <button 
          onClick={handleGetCurrentLocation}
          className="absolute top-6 right-6 z-10 bg-white text-black p-3 rounded-full shadow-2xl hover:scale-110 transition-transform active:scale-95 border-2 border-transparent hover:border-blue-500"
          title="Minha Localização"
        >
          <Navigation className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

