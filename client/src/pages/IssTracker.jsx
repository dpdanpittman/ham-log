import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';

// ISS icon
const issIcon = new L.DivIcon({
  html: `<div style="font-size: 28px; text-shadow: 0 0 3px white;">🛰️</div>`,
  className: '',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

// Component to update map center
function MapUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      // Don't auto-pan, let user control the map
    }
  }, [position, map]);

  return null;
}

// ISS info constants
const ISS_INFO = {
  frequencies: [
    { freq: '145.800 MHz', mode: 'FM Voice Downlink', notes: 'Cross-band repeater' },
    { freq: '437.800 MHz', mode: 'Packet/APRS', notes: 'Digipeater' },
    { freq: '145.825 MHz', mode: 'APRS Uplink', notes: 'Packet radio' },
  ],
  callsigns: ['NA1SS', 'RS0ISS', 'DP0ISS', 'OR4ISS'],
};

export default function IssTracker() {
  const [position, setPosition] = useState(null);
  const [crew, setCrew] = useState(null);
  const [passes, setPasses] = useState([]);
  const [groundTrack, setGroundTrack] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [followIss, setFollowIss] = useState(false);
  const mapRef = useRef(null);

  // Fetch ISS position
  const fetchPosition = async () => {
    try {
      const response = await fetch('/api/iss/position');
      if (!response.ok) throw new Error('Failed to fetch position');

      const data = await response.json();
      setPosition(data);

      // Add to ground track
      setGroundTrack(prev => {
        const newTrack = [...prev, [data.latitude, data.longitude]];
        // Keep last 100 points (about 8 minutes of track)
        return newTrack.slice(-100);
      });

      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  // Fetch crew data
  const fetchCrew = async () => {
    try {
      const response = await fetch('/api/iss/crew');
      if (!response.ok) return;
      const data = await response.json();
      setCrew(data);
    } catch (err) {
      console.error('Failed to fetch crew:', err);
    }
  };

  // Fetch pass predictions
  const fetchPasses = async (lat, lon) => {
    try {
      const response = await fetch(`/api/iss/passes?lat=${lat}&lon=${lon}`);
      if (!response.ok) return;
      const data = await response.json();
      setPasses(data.passes || []);
    } catch (err) {
      console.error('Failed to fetch passes:', err);
    }
  };

  // Get user location
  const getUserLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lon: pos.coords.longitude };
          setUserLocation(loc);
          fetchPasses(loc.lat, loc.lon);
        },
        () => {
          // Fallback to a default location if denied
          console.log('Geolocation denied');
        }
      );
    }
  };

  useEffect(() => {
    // Initial fetches
    fetchPosition();
    fetchCrew();
    getUserLocation();
    setLoading(false);

    // Update position every 5 seconds
    const positionInterval = setInterval(fetchPosition, 5000);

    // Update crew every 5 minutes
    const crewInterval = setInterval(fetchCrew, 5 * 60 * 1000);

    return () => {
      clearInterval(positionInterval);
      clearInterval(crewInterval);
    };
  }, []);

  // Follow ISS on map
  useEffect(() => {
    if (followIss && position && mapRef.current) {
      mapRef.current.setView([position.latitude, position.longitude], mapRef.current.getZoom());
    }
  }, [position, followIss]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading ISS data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">ISS Tracker</h2>
          <p className="text-gray-600 text-sm mt-1">
            Live International Space Station position and ham radio info
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFollowIss(!followIss)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              followIss
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {followIss ? 'Following ISS' : 'Follow ISS'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-800">
          {error}
        </div>
      )}

      {/* Live Position Stats */}
      {position && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="Latitude"
            value={position.latitude.toFixed(4)}
            unit="°"
          />
          <StatCard
            label="Longitude"
            value={position.longitude.toFixed(4)}
            unit="°"
          />
          <StatCard
            label="Altitude"
            value={position.altitude}
            unit="km"
          />
          <StatCard
            label="Velocity"
            value={(position.velocity / 1000).toFixed(1)}
            unit="km/s"
          />
        </div>
      )}

      {/* Map */}
      <div className="bg-white rounded-lg shadow overflow-hidden" style={{ height: '500px' }}>
        <MapContainer
          center={position ? [position.latitude, position.longitude] : [0, 0]}
          zoom={3}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Ground track */}
          {groundTrack.length > 1 && (
            <Polyline
              positions={groundTrack}
              color="#3B82F6"
              weight={2}
              opacity={0.7}
              dashArray="5, 5"
            />
          )}

          {/* ISS position */}
          {position && (
            <>
              {/* Visibility footprint (approximate 2,200 km radius) */}
              <Circle
                center={[position.latitude, position.longitude]}
                radius={2200000}
                fillColor="#3B82F6"
                fillOpacity={0.1}
                color="#3B82F6"
                weight={1}
                opacity={0.3}
              />

              <Marker
                position={[position.latitude, position.longitude]}
                icon={issIcon}
              >
                <Popup>
                  <div className="text-center">
                    <strong className="text-lg">ISS</strong>
                    <br />
                    <span className="font-mono text-sm">
                      {position.latitude.toFixed(2)}°, {position.longitude.toFixed(2)}°
                    </span>
                    <br />
                    <span className="text-gray-600 text-sm">
                      Alt: {position.altitude} km
                    </span>
                  </div>
                </Popup>
              </Marker>
            </>
          )}

          {/* User location */}
          {userLocation && (
            <Marker
              position={[userLocation.lat, userLocation.lon]}
              icon={new L.DivIcon({
                html: '<div style="font-size: 24px;">📍</div>',
                className: '',
                iconSize: [24, 24],
                iconAnchor: [12, 24],
              })}
            >
              <Popup>Your Location</Popup>
            </Marker>
          )}

          <MapUpdater position={followIss ? position : null} />
        </MapContainer>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Radio Frequencies */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">ISS Ham Radio Frequencies</h3>
          <div className="space-y-3">
            {ISS_INFO.frequencies.map((freq, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="font-mono text-blue-600 font-medium whitespace-nowrap">
                  {freq.freq}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-800">{freq.mode}</div>
                  <div className="text-sm text-gray-600">{freq.notes}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">ISS Callsigns</h4>
            <div className="flex flex-wrap gap-2">
              {ISS_INFO.callsigns.map((call) => (
                <span key={call} className="px-2 py-1 bg-blue-100 text-blue-800 rounded font-mono text-sm">
                  {call}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Crew */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Current Crew {crew && <span className="text-gray-500">({crew.count})</span>}
          </h3>
          {crew ? (
            <ul className="space-y-2">
              {crew.crew.map((member, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="text-xl">👨‍🚀</span>
                  <span className="text-gray-800">{member}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">Loading crew information...</p>
          )}

          {crew && crew.totalInSpace > crew.count && (
            <p className="mt-4 text-sm text-gray-500">
              Total humans in space: {crew.totalInSpace}
            </p>
          )}
        </div>
      </div>

      {/* Pass Predictions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Upcoming Visible Passes
          {userLocation && (
            <span className="text-sm font-normal text-gray-500 ml-2">
              (for your location)
            </span>
          )}
        </h3>

        {!userLocation && (
          <div className="text-center py-8">
            <button
              onClick={getUserLocation}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Enable Location for Pass Predictions
            </button>
          </div>
        )}

        {userLocation && passes.length === 0 && (
          <div className="text-center py-4 text-gray-500">
            <p>No visible passes found for your location in the next 10 days.</p>
            <p className="text-sm mt-2">
              Note: Pass predictions require an N2YO API key to be configured on the server.
            </p>
          </div>
        )}

        {passes.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Date/Time</th>
                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Start</th>
                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Max Elevation</th>
                  <th className="px-4 py-2 text-left font-semibold text-gray-700">End</th>
                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {passes.slice(0, 10).map((pass, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-4 py-2 font-medium text-gray-800">
                      {new Date(pass.startTime).toLocaleDateString()}<br />
                      <span className="text-gray-600">{new Date(pass.startTime).toLocaleTimeString()}</span>
                    </td>
                    <td className="px-4 py-2 text-gray-600">
                      {pass.startAzCompass} ({pass.startAzimuth}°)<br />
                      <span className="text-xs">El: {pass.startElevation}°</span>
                    </td>
                    <td className="px-4 py-2">
                      <span className={`font-medium ${pass.maxElevation >= 45 ? 'text-green-600' : pass.maxElevation >= 20 ? 'text-yellow-600' : 'text-gray-600'}`}>
                        {pass.maxElevation}°
                      </span>
                      <br />
                      <span className="text-xs text-gray-500">{pass.maxAzCompass}</span>
                    </td>
                    <td className="px-4 py-2 text-gray-600">
                      {pass.endAzCompass} ({pass.endAzimuth}°)<br />
                      <span className="text-xs">El: {pass.endElevation}°</span>
                    </td>
                    <td className="px-4 py-2 text-gray-600">
                      {Math.round(pass.duration / 60)} min
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <svg className="w-6 h-6 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="font-medium text-blue-800">Working the ISS</h4>
            <ul className="text-blue-700 text-sm mt-1 space-y-1">
              <li>The ISS has an amateur radio station with a cross-band FM repeater.</li>
              <li>Listen on 145.80 MHz FM when the ISS is overhead (within the blue circle on the map).</li>
              <li>A handheld with a whip antenna can work for receiving; a small Yagi helps for transmitting.</li>
              <li>Best passes are those with high maximum elevation (45°+).</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Data Source */}
      <p className="text-xs text-gray-500 text-center">
        Position data from{' '}
        <a href="http://open-notify.org/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
          Open Notify
        </a>
        . Pass predictions from{' '}
        <a href="https://www.n2yo.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
          N2YO
        </a>
        . Updates every 5 seconds.
      </p>
    </div>
  );
}

function StatCard({ label, value, unit }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="text-sm font-medium text-gray-500">{label}</div>
      <div className="text-2xl font-bold text-gray-800 mt-1">
        {value}
        <span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>
      </div>
    </div>
  );
}
