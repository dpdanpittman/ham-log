import { useState, useEffect } from 'react';
import { stats } from '../utils/api';

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC'
];

export default function Awards() {
  const [dxcc, setDxcc] = useState(null);
  const [was, setWas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dxcc');
  const [bandFilter, setBandFilter] = useState('');
  const [modeFilter, setModeFilter] = useState('');

  useEffect(() => {
    loadAwards();
  }, [bandFilter, modeFilter]);

  async function loadAwards() {
    setLoading(true);
    try {
      const params = {};
      if (bandFilter) params.band = bandFilter;
      if (modeFilter) params.mode = modeFilter;

      const [dxccData, wasData] = await Promise.all([
        stats.dxcc(params),
        stats.was(params),
      ]);
      setDxcc(dxccData);
      setWas(wasData);
    } catch (error) {
      console.error('Failed to load awards:', error);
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
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Award Tracking</h2>

        {/* Filters */}
        <div className="flex gap-3">
          <select
            value={bandFilter}
            onChange={(e) => setBandFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">All Bands</option>
            {['160m', '80m', '40m', '30m', '20m', '17m', '15m', '12m', '10m', '6m', '2m'].map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">All Modes</option>
            {['SSB', 'CW', 'FT8', 'FT4', 'RTTY'].map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('dxcc')}
            className={`pb-3 px-1 font-medium transition-colors ${
              activeTab === 'dxcc'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            DXCC ({dxcc?.worked || 0})
          </button>
          <button
            onClick={() => setActiveTab('was')}
            className={`pb-3 px-1 font-medium transition-colors ${
              activeTab === 'was'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            WAS ({was?.worked || 0}/50)
          </button>
        </div>
      </div>

      {activeTab === 'dxcc' && <DxccView data={dxcc} />}
      {activeTab === 'was' && <WasView data={was} />}
    </div>
  );
}

function DxccView({ data }) {
  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Progress Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-600 font-medium">Entities Worked</p>
          <p className="text-3xl font-bold text-blue-700">{data.worked}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-600 font-medium">Confirmed</p>
          <p className="text-3xl font-bold text-green-700">{data.confirmed}</p>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-600 font-medium">Current DXCC</p>
          <p className="text-3xl font-bold text-gray-700">340</p>
          <p className="text-xs text-gray-500">Total entities</p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <p className="text-sm text-purple-600 font-medium">Progress</p>
          <p className="text-3xl font-bold text-purple-700">
            {((data.worked / 340) * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="font-semibold text-gray-800 mb-3">DXCC Progress</h3>
        <div className="relative h-8 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="absolute h-full bg-green-500"
            style={{ width: `${(data.confirmed / 340) * 100}%` }}
          />
          <div
            className="absolute h-full bg-blue-500 opacity-50"
            style={{ width: `${(data.worked / 340) * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-sm text-gray-600 mt-2">
          <span>0</span>
          <span>100 (DXCC)</span>
          <span>340</span>
        </div>
      </div>

      {/* Entity List */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="font-semibold text-gray-800 mb-4">Entities Worked ({data.entities.length})</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-96 overflow-y-auto">
          {data.entities.map((entity) => (
            <div
              key={entity.dxcc || entity.country}
              className={`px-3 py-2 rounded ${
                entity.confirmed
                  ? 'bg-green-100 text-green-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              <div className="font-medium truncate">{entity.country}</div>
              <div className="text-xs opacity-75">
                {entity.total} QSO{entity.total !== 1 ? 's' : ''}
                {entity.confirmed && ' - Confirmed'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WasView({ data }) {
  if (!data) return null;

  const workedSet = new Set(data.states.map((s) => s.state));
  const confirmedSet = new Set(data.states.filter((s) => s.confirmed).map((s) => s.state));

  return (
    <div className="space-y-6">
      {/* Progress Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-600 font-medium">States Worked</p>
          <p className="text-3xl font-bold text-blue-700">{data.worked}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-600 font-medium">Confirmed</p>
          <p className="text-3xl font-bold text-green-700">{data.confirmed}</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-600 font-medium">Needed</p>
          <p className="text-3xl font-bold text-red-700">{50 - data.worked}</p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <p className="text-sm text-purple-600 font-medium">Progress</p>
          <p className="text-3xl font-bold text-purple-700">
            {((data.worked / 50) * 100).toFixed(0)}%
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="font-semibold text-gray-800 mb-3">WAS Progress</h3>
        <div className="relative h-8 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="absolute h-full bg-green-500"
            style={{ width: `${(data.confirmed / 50) * 100}%` }}
          />
          <div
            className="absolute h-full bg-blue-500 opacity-50"
            style={{ width: `${(data.worked / 50) * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-sm text-gray-600 mt-2">
          <span>0</span>
          <span>25</span>
          <span>50 (WAS)</span>
        </div>
      </div>

      {/* State Grid */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="font-semibold text-gray-800 mb-4">All States</h3>
        <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
          {US_STATES.map((state) => {
            const isWorked = workedSet.has(state);
            const isConfirmed = confirmedSet.has(state);
            return (
              <div
                key={state}
                className={`p-2 text-center rounded font-mono font-semibold ${
                  isConfirmed
                    ? 'bg-green-500 text-white'
                    : isWorked
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
                title={
                  isConfirmed
                    ? `${state} - Confirmed`
                    : isWorked
                    ? `${state} - Worked`
                    : `${state} - Needed`
                }
              >
                {state}
              </div>
            );
          })}
        </div>
      </div>

      {/* Needed States */}
      {data.missingStates.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-800 mb-4">
            States Needed ({data.missingStates.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {data.missingStates.map((state) => (
              <span
                key={state}
                className="px-3 py-1 bg-red-100 text-red-700 rounded font-mono"
              >
                {state}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
