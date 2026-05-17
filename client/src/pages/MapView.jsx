import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { stats } from '../utils/api';

// Grid square to lat/lon conversion
function gridToLatLon(grid) {
  if (!grid || grid.length < 4) return null;

  const upper = grid.toUpperCase();

  const lon = (upper.charCodeAt(0) - 65) * 20 - 180;
  const lat = (upper.charCodeAt(1) - 65) * 10 - 90;

  const lonSquare = parseInt(upper[2]) * 2;
  const latSquare = parseInt(upper[3]);

  let finalLon = lon + lonSquare + 1;
  let finalLat = lat + latSquare + 0.5;

  if (grid.length >= 6) {
    const lonSub = (upper.charCodeAt(4) - 65) * (2 / 24);
    const latSub = (upper.charCodeAt(5) - 65) * (1 / 24);
    finalLon = lon + lonSquare + lonSub + (1 / 24);
    finalLat = lat + latSquare + latSub + (0.5 / 24);
  }

  return { lat: finalLat, lon: finalLon };
}

export default function MapView() {
  const [grids, setGrids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mapData, setMapData] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const data = await stats.grids();
      setGrids(data.grids);

      // Convert grids to map markers
      const markers = data.grids
        .map((g) => {
          const coords = gridToLatLon(g.grid_square);
          if (!coords) return null;
          return {
            ...g,
            ...coords,
          };
        })
        .filter(Boolean);

      setMapData(markers);
    } catch (error) {
      console.error('Failed to load map data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Contact Map</h2>
        <div className="text-sm text-gray-600">
          {grids.length} grid squares worked
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden" style={{ height: '600px' }}>
        <MapContainer
          center={[40, -40]}
          zoom={2}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {mapData.map((marker, index) => (
            <CircleMarker
              key={index}
              center={[marker.lat, marker.lon]}
              radius={Math.min(8 + marker.count, 20)}
              fillColor={marker.confirmed ? '#10B981' : '#3B82F6'}
              color={marker.confirmed ? '#059669' : '#2563EB'}
              weight={2}
              opacity={0.8}
              fillOpacity={0.6}
            >
              <Popup>
                <div className="text-center">
                  <strong className="font-mono text-lg">{marker.grid_square}</strong>
                  <br />
                  <span className="text-gray-600">{marker.count} QSO{marker.count !== 1 ? 's' : ''}</span>
                  {marker.confirmed && (
                    <>
                      <br />
                      <span className="text-green-600 text-sm">Confirmed</span>
                    </>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      {/* Legend */}
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="font-semibold text-gray-800 mb-2">Legend</h3>
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-blue-500"></div>
            <span className="text-sm text-gray-600">Worked</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500"></div>
            <span className="text-sm text-gray-600">Confirmed</span>
          </div>
        </div>
      </div>

      {/* Grid List */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="font-semibold text-gray-800 mb-4">Grid Squares ({grids.length})</h3>
        <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
          {grids.map((g) => (
            <span
              key={g.grid_square}
              className={`px-2 py-1 rounded font-mono text-sm ${
                g.confirmed
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {g.grid_square}
              <span className="text-xs ml-1 opacity-75">({g.count})</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
