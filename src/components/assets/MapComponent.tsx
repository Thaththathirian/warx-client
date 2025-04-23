
import React, { useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix for marker icons not displaying correctly
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Set the default icon for all markers
L.Marker.prototype.options.icon = DefaultIcon;

interface Peer {
  geo: {
    latitude: number;
    longitude: number;
  };
  ip: string;
  city?: string;
  country?: string;
  isp?: string;
  seeder: boolean;
}

interface MapComponentProps {
  peers: Peer[];
}

const MapComponent = ({ peers }: MapComponentProps) => {
  const mapRef = useRef<L.Map | null>(null);

  // Helper function to create custom icons based on seeder status
  const createCustomIcon = (isSeeder: boolean) => {
    return L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="background-color: ${isSeeder ? '#22c55e' : '#f97316'}; width: 10px; height: 10px; border-radius: 50%; border: 1px solid white;"></div>`,
      iconSize: [10, 10],
      iconAnchor: [5, 5],
    });
  };

  return (
    <MapContainer 
      center={[20, 0]} 
      zoom={2} 
      style={{ height: '100%', width: '100%', background: '#242731' }}
      zoomControl={false}
      attributionControl={false}
      ref={mapRef}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        className="map-tiles-dark"
      />
      {peers.map((peer, index) => (
        <Marker 
          key={`${peer.ip}-${index}`}
          position={[peer.geo.latitude, peer.geo.longitude]}
          icon={createCustomIcon(peer.seeder)}
        >
          <Popup>
            <div className="p-1">
              <div className="font-semibold">{peer.city || 'Unknown City'}, {peer.country || 'Unknown Country'}</div>
              <div className="text-xs text-gray-400">{peer.isp || 'Unknown ISP'}</div>
              <div className="text-xs mt-1" style={{ color: peer.seeder ? '#22c55e' : '#f97316' }}>
                {peer.seeder ? 'Seeder' : 'Leecher'}
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default MapComponent;
