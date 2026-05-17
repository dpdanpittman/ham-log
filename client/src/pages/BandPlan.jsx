import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BAND_PLAN, LICENSE_COLORS, LICENSE_NAMES, BAND_ORDER, HF_BANDS, VHF_UHF_BANDS } from '../data/bandplan';

export default function BandPlan() {
  const [selectedLicense, setSelectedLicense] = useState('all');
  const [showHF, setShowHF] = useState(true);
  const [showVHF, setShowVHF] = useState(true);

  const visibleBands = BAND_ORDER.filter((band) => {
    if (showHF && HF_BANDS.includes(band)) return true;
    if (showVHF && VHF_UHF_BANDS.includes(band)) return true;
    return false;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">US Amateur Band Plan</h2>
          <p className="text-gray-600 text-sm mt-1">FCC Part 97 frequency allocations by license class</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-wrap gap-4 items-center">
          {/* License Filter */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">License:</span>
            <select
              value={selectedLicense}
              onChange={(e) => setSelectedLicense(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
            >
              <option value="all">All Classes</option>
              <option value="T">Technician</option>
              <option value="G">General</option>
              <option value="A">Advanced</option>
              <option value="E">Extra</option>
            </select>
          </div>

          {/* Band Type Toggles */}
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showHF}
                onChange={(e) => setShowHF(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-700">HF Bands</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showVHF}
                onChange={(e) => setShowVHF(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-700">VHF/UHF</span>
            </label>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex flex-wrap gap-3">
            {Object.entries(LICENSE_NAMES).map(([code, name]) => (
              <div key={code} className="flex items-center gap-1.5">
                <div className={`w-4 h-4 rounded ${LICENSE_COLORS[code].bg} ${LICENSE_COLORS[code].border} border`}></div>
                <span className="text-xs text-gray-600">{name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Band Cards */}
      <div className="space-y-4">
        {visibleBands.map((bandKey) => {
          const band = BAND_PLAN[bandKey];
          return (
            <BandCard
              key={bandKey}
              bandKey={bandKey}
              band={band}
              selectedLicense={selectedLicense}
            />
          );
        })}
      </div>

      {visibleBands.length === 0 && (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          No bands selected. Enable HF or VHF/UHF bands above.
        </div>
      )}
    </div>
  );
}

function BandCard({ bandKey, band, selectedLicense }) {
  const [expanded, setExpanded] = useState(false);

  // Filter segments by license class
  const relevantSegments = selectedLicense === 'all'
    ? band.segments
    : band.segments.filter((seg) => seg.classes.includes(selectedLicense));

  // Calculate band width for visualization
  const bandWidth = band.range[1] - band.range[0];

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {/* Header */}
      <div
        className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-2xl font-bold text-blue-600 w-16">{bandKey}</div>
            <div>
              <h3 className="font-semibold text-gray-800">{band.name}</h3>
              <p className="text-sm text-gray-500">
                {band.range[0].toFixed(3)} - {band.range[1].toFixed(3)} MHz
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to={`/band/${bandKey}`}
              onClick={(e) => e.stopPropagation()}
              className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
            >
              Details
            </Link>
            <svg
              className={`w-5 h-5 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* Visual Band Chart */}
        <div className="mt-4">
          <div className="h-8 bg-gray-100 rounded-lg overflow-hidden relative flex">
            {relevantSegments.map((segment, idx) => {
              const startPercent = ((segment.start - band.range[0]) / bandWidth) * 100;
              const widthPercent = ((segment.end - segment.start) / bandWidth) * 100;

              // Get the most restrictive license class color
              const licenseClass = segment.classes[segment.classes.length - 1];
              const colors = LICENSE_COLORS[licenseClass];

              return (
                <div
                  key={idx}
                  className={`absolute h-full ${colors.bg} border-r ${colors.border}`}
                  style={{
                    left: `${startPercent}%`,
                    width: `${Math.max(widthPercent, 1)}%`,
                  }}
                  title={`${segment.start}-${segment.end} MHz: ${segment.modes.join(', ')} (${segment.classes.join('/')})`}
                />
              );
            })}
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs text-gray-500">{band.range[0]} MHz</span>
            <span className="text-xs text-gray-500">{band.range[1]} MHz</span>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          {/* Propagation */}
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-1">Propagation</h4>
            <p className="text-sm text-gray-600">{band.propagation}</p>
          </div>

          {/* Segments Table */}
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Frequency Allocations</h4>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-gray-700">Frequency</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-700">Modes</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-700">Classes</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-700">Power</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {relevantSegments.map((segment, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 font-mono text-gray-800">
                        {segment.start.toFixed(3)} - {segment.end.toFixed(3)}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-1">
                          {segment.modes.map((mode) => (
                            <span
                              key={mode}
                              className="px-1.5 py-0.5 text-xs rounded bg-gray-100 text-gray-700"
                            >
                              {mode}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex gap-1">
                          {segment.classes.map((cls) => (
                            <span
                              key={cls}
                              className={`px-1.5 py-0.5 text-xs rounded ${LICENSE_COLORS[cls].bg} ${LICENSE_COLORS[cls].text}`}
                            >
                              {cls}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-gray-600">
                        {segment.power}W
                        {segment.note && <span className="text-gray-400 ml-1">({segment.note})</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Common Frequencies */}
          {band.commonFreqs && band.commonFreqs.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Common Frequencies</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {band.commonFreqs.map((freq, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <span className="font-mono text-blue-600">{freq.freq.toFixed(3)}</span>
                    <span className="text-gray-600">{freq.usage}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {band.notes && band.notes.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Notes</h4>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                {band.notes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
