import { useState, useEffect } from 'react';

const BAND_ORDER = ['80m-40m', '30m-20m', '17m-15m', '12m-10m'];

const CONDITION_COLORS = {
  Good: 'bg-green-100 text-green-800 border-green-300',
  Fair: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  Poor: 'bg-red-100 text-red-800 border-red-300',
};

const K_INDEX_LEVELS = [
  { max: 1, label: 'Quiet', color: 'bg-green-500' },
  { max: 2, label: 'Unsettled', color: 'bg-green-400' },
  { max: 3, label: 'Unsettled', color: 'bg-yellow-400' },
  { max: 4, label: 'Active', color: 'bg-yellow-500' },
  { max: 5, label: 'Minor Storm', color: 'bg-orange-500' },
  { max: 6, label: 'Moderate Storm', color: 'bg-orange-600' },
  { max: 7, label: 'Strong Storm', color: 'bg-red-500' },
  { max: 8, label: 'Severe Storm', color: 'bg-red-600' },
  { max: 9, label: 'Extreme Storm', color: 'bg-red-700' },
];

function getKIndexInfo(k) {
  return K_INDEX_LEVELS.find(level => k <= level.max) || K_INDEX_LEVELS[K_INDEX_LEVELS.length - 1];
}

export default function Propagation() {
  const [solarData, setSolarData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [solarRes, alertsRes] = await Promise.all([
        fetch('/api/propagation/solar'),
        fetch('/api/propagation/alerts'),
      ]);

      if (!solarRes.ok) throw new Error('Failed to fetch solar data');

      const solar = await solarRes.json();
      setSolarData(solar);

      if (alertsRes.ok) {
        const alertData = await alertsRes.json();
        setAlerts(alertData);
      }

      setLastRefresh(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Auto-refresh every 15 minutes
    const interval = setInterval(fetchData, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !solarData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading propagation data...</p>
        </div>
      </div>
    );
  }

  if (error && !solarData) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-700">{error}</p>
        <button
          onClick={fetchData}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const kInfo = solarData ? getKIndexInfo(solarData.kIndex) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Propagation Dashboard</h2>
          <p className="text-gray-600 text-sm mt-1">
            Solar and HF band conditions
            {lastRefresh && (
              <span className="ml-2">
                (Updated: {lastRefresh.toLocaleTimeString()})
              </span>
            )}
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {solarData?.stale && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-800">
          Using cached data. Live data temporarily unavailable.
        </div>
      )}

      {/* Solar Indices */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SolarIndex
          label="Solar Flux Index"
          value={solarData?.solarFluxIndex}
          unit="sfu"
          description="Higher is better for HF (>100 good)"
          colorFn={(v) => v >= 100 ? 'text-green-600' : v >= 70 ? 'text-yellow-600' : 'text-red-600'}
        />
        <SolarIndex
          label="Sunspot Number"
          value={solarData?.sunspots}
          description="More sunspots = better HF"
          colorFn={(v) => v >= 50 ? 'text-green-600' : v >= 20 ? 'text-yellow-600' : 'text-red-600'}
        />
        <SolarIndex
          label="A-Index"
          value={solarData?.aIndex}
          description="Lower is better (<10 quiet)"
          colorFn={(v) => v < 10 ? 'text-green-600' : v < 30 ? 'text-yellow-600' : 'text-red-600'}
        />
        <SolarIndex
          label="K-Index"
          value={solarData?.kIndex}
          description={kInfo?.label || 'Geomagnetic activity'}
          colorFn={(v) => v <= 2 ? 'text-green-600' : v <= 4 ? 'text-yellow-600' : 'text-red-600'}
        />
      </div>

      {/* K-Index Gauge */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">K-Index (Geomagnetic Activity)</h3>
        <div className="flex gap-1 h-8 rounded-lg overflow-hidden">
          {K_INDEX_LEVELS.map((level, idx) => (
            <div
              key={idx}
              className={`flex-1 ${level.color} ${solarData?.kIndex === idx ? 'ring-2 ring-offset-2 ring-gray-800' : ''}`}
              title={`K${idx}: ${level.label}`}
            >
              <div className="h-full flex items-center justify-center text-xs text-white font-medium">
                {idx}
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Quiet</span>
          <span>Active</span>
          <span>Storm</span>
        </div>
        {kInfo && (
          <p className="mt-3 text-center">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${kInfo.color} text-white`}>
              Current: K{solarData?.kIndex} - {kInfo.label}
            </span>
          </p>
        )}
      </div>

      {/* Band Conditions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">HF Band Conditions</h3>

        {solarData?.bandConditions && Object.keys(solarData.bandConditions).length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Band</th>
                  <th className="px-4 py-2 text-center font-semibold text-gray-700">Day</th>
                  <th className="px-4 py-2 text-center font-semibold text-gray-700">Night</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {BAND_ORDER.filter(band => solarData.bandConditions[band]).map((band) => {
                  const conditions = solarData.bandConditions[band];
                  return (
                    <tr key={band} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-800">{band}</td>
                      <td className="px-4 py-3 text-center">
                        <ConditionBadge condition={conditions.day} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <ConditionBadge condition={conditions.night} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">Band condition data not available</p>
        )}
      </div>

      {/* Additional Solar Data */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Additional Solar Data</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <DataItem label="X-Ray Flux" value={solarData?.xray} />
          <DataItem label="Solar Wind" value={solarData?.solarWind} unit="km/s" />
          <DataItem label="Geomag Field" value={solarData?.geomagField} />
          <DataItem label="Signal Noise" value={solarData?.signalNoise} />
          <DataItem label="MUF" value={solarData?.muf} unit="MHz" />
          <DataItem label="foF2" value={solarData?.fof2} unit="MHz" />
          <DataItem label="Aurora" value={solarData?.aurora} />
          <DataItem label="Proton Flux" value={solarData?.protonFlux} />
        </div>
      </div>

      {/* Space Weather Alerts */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Space Weather Alerts (Last 24h)</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {alerts.slice(0, 10).map((alert, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{alert.message}</p>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {new Date(alert.issue_datetime).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <svg className="w-6 h-6 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="font-medium text-blue-800">Understanding the Data</h4>
            <ul className="text-blue-700 text-sm mt-1 space-y-1">
              <li><strong>SFI (Solar Flux Index):</strong> Higher values (100+) mean better HF propagation</li>
              <li><strong>A-Index:</strong> 24-hour average of geomagnetic activity. Lower is better.</li>
              <li><strong>K-Index:</strong> 3-hour geomagnetic activity. K0-K2 = Quiet, K3-K4 = Unsettled, K5+ = Storm</li>
              <li><strong>MUF:</strong> Maximum Usable Frequency - highest frequency that will propagate</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Data Source */}
      <p className="text-xs text-gray-500 text-center">
        Data provided by{' '}
        <a href="https://www.hamqsl.com/solar.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
          HamQSL
        </a>
        {' '}and{' '}
        <a href="https://www.swpc.noaa.gov/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
          NOAA SWPC
        </a>
        . Updated: {solarData?.updated || 'Unknown'}
      </p>
    </div>
  );
}

function SolarIndex({ label, value, unit, description, colorFn }) {
  const colorClass = value != null && colorFn ? colorFn(value) : 'text-gray-800';

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="text-sm font-medium text-gray-500">{label}</div>
      <div className={`text-3xl font-bold mt-1 ${colorClass}`}>
        {value != null ? value : '--'}
        {unit && <span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>}
      </div>
      <div className="text-xs text-gray-500 mt-1">{description}</div>
    </div>
  );
}

function ConditionBadge({ condition }) {
  const colorClass = CONDITION_COLORS[condition] || 'bg-gray-100 text-gray-800 border-gray-300';

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${colorClass}`}>
      {condition || 'Unknown'}
    </span>
  );
}

function DataItem({ label, value, unit }) {
  return (
    <div className="text-center p-3 bg-gray-50 rounded-lg">
      <div className="text-xs font-medium text-gray-500 uppercase">{label}</div>
      <div className="text-lg font-semibold text-gray-800 mt-1">
        {value || '--'}
        {unit && value && <span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>}
      </div>
    </div>
  );
}
