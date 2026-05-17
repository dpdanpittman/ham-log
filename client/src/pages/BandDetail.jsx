import { useParams, Link } from 'react-router-dom';
import { BAND_PLAN, LICENSE_COLORS, LICENSE_NAMES, BAND_ORDER } from '../data/bandplan';

export default function BandDetail() {
  const { band: bandKey } = useParams();
  const band = BAND_PLAN[bandKey];

  if (!band) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <h2 className="text-xl font-bold text-gray-800 mb-2">Band Not Found</h2>
        <p className="text-gray-600 mb-4">The band "{bandKey}" was not found.</p>
        <Link to="/bandplan" className="text-blue-600 hover:underline">
          Back to Band Plan
        </Link>
      </div>
    );
  }

  // Find previous and next bands for navigation
  const currentIndex = BAND_ORDER.indexOf(bandKey);
  const prevBand = currentIndex > 0 ? BAND_ORDER[currentIndex - 1] : null;
  const nextBand = currentIndex < BAND_ORDER.length - 1 ? BAND_ORDER[currentIndex + 1] : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link to="/bandplan" className="text-blue-600 hover:underline text-sm mb-2 inline-block">
            &larr; Back to Band Plan
          </Link>
          <h2 className="text-2xl font-bold text-gray-800">{band.name}</h2>
          <p className="text-gray-600">
            {band.range[0].toFixed(3)} - {band.range[1].toFixed(3)} MHz
          </p>
        </div>
        <div className="flex gap-2">
          {prevBand && (
            <Link
              to={`/band/${prevBand}`}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700"
            >
              &larr; {prevBand}
            </Link>
          )}
          {nextBand && (
            <Link
              to={`/band/${nextBand}`}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700"
            >
              {nextBand} &rarr;
            </Link>
          )}
        </div>
      </div>

      {/* Band Overview */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Band Overview</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Wavelength</h4>
            <p className="text-gray-800">{band.wavelength}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Frequency Range</h4>
            <p className="text-gray-800 font-mono">
              {band.range[0].toFixed(3)} - {band.range[1].toFixed(3)} MHz
            </p>
          </div>
        </div>

        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-500 mb-1">Propagation Characteristics</h4>
          <p className="text-gray-800">{band.propagation}</p>
        </div>
      </div>

      {/* Visual Band Chart */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Frequency Allocation Chart</h3>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mb-4">
          {Object.entries(LICENSE_NAMES).map(([code, name]) => (
            <div key={code} className="flex items-center gap-1.5">
              <div className={`w-4 h-4 rounded ${LICENSE_COLORS[code].bg} ${LICENSE_COLORS[code].border} border`}></div>
              <span className="text-sm text-gray-600">{name}</span>
            </div>
          ))}
        </div>

        {/* Chart */}
        <BandChart band={band} />
      </div>

      {/* Detailed Allocations Table */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Detailed Frequency Allocations</h3>

        <div className="overflow-x-auto -mx-6 px-6">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Frequency (MHz)</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Modes</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">License Classes</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Max Power</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {band.segments.map((segment, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-gray-800">
                    {segment.start.toFixed(3)} - {segment.end.toFixed(3)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {segment.modes.map((mode) => (
                        <span
                          key={mode}
                          className="px-2 py-0.5 text-xs rounded bg-gray-100 text-gray-700"
                        >
                          {mode}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {segment.classes.map((cls) => (
                        <span
                          key={cls}
                          className={`px-2 py-0.5 text-xs rounded font-medium ${LICENSE_COLORS[cls].bg} ${LICENSE_COLORS[cls].text}`}
                        >
                          {LICENSE_NAMES[cls]}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-800">{segment.power}W PEP</td>
                  <td className="px-4 py-3 text-gray-600 text-sm">
                    {segment.note || '-'}
                    {segment.channel && `Channel ${segment.channel}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Common Frequencies */}
      {band.commonFreqs && band.commonFreqs.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Common Frequencies & Activities</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {band.commonFreqs.map((freq, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-3">
                <div className="font-mono text-lg text-blue-600">{freq.freq.toFixed(3)} MHz</div>
                <div className="text-sm text-gray-600">{freq.usage}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notes and Rules */}
      {band.notes && band.notes.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Band Rules & Notes</h3>

          <ul className="space-y-2">
            {band.notes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <svg className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-gray-700">{note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Part 97 Reference */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">FCC Part 97 Reference</h3>
        <p className="text-blue-700 text-sm mb-3">
          The frequency allocations shown are based on FCC Part 97 rules for amateur radio operators in the United States (ITU Region 2).
        </p>
        <a
          href="https://www.ecfr.gov/current/title-47/chapter-I/subchapter-D/part-97"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline text-sm"
        >
          View FCC Part 97 Regulations &rarr;
        </a>
      </div>
    </div>
  );
}

function BandChart({ band }) {
  const bandWidth = band.range[1] - band.range[0];

  // Group segments by their vertical position to handle overlaps
  const rows = [];

  band.segments.forEach((segment) => {
    const startPercent = ((segment.start - band.range[0]) / bandWidth) * 100;
    const widthPercent = ((segment.end - segment.start) / bandWidth) * 100;

    // Find a row where this segment doesn't overlap
    let placed = false;
    for (const row of rows) {
      const overlaps = row.some((s) => {
        return !(startPercent >= s.startPercent + s.widthPercent || startPercent + widthPercent <= s.startPercent);
      });
      if (!overlaps) {
        row.push({ ...segment, startPercent, widthPercent });
        placed = true;
        break;
      }
    }
    if (!placed) {
      rows.push([{ ...segment, startPercent, widthPercent }]);
    }
  });

  return (
    <div className="space-y-2">
      {rows.map((row, rowIdx) => (
        <div key={rowIdx} className="h-10 bg-gray-100 rounded relative">
          {row.map((segment, segIdx) => {
            const licenseClass = segment.classes[segment.classes.length - 1];
            const colors = LICENSE_COLORS[licenseClass];

            return (
              <div
                key={segIdx}
                className={`absolute h-full ${colors.bg} border ${colors.border} rounded flex items-center justify-center overflow-hidden cursor-default`}
                style={{
                  left: `${segment.startPercent}%`,
                  width: `${Math.max(segment.widthPercent, 2)}%`,
                }}
                title={`${segment.start.toFixed(3)}-${segment.end.toFixed(3)} MHz: ${segment.modes.join(', ')} (${segment.classes.map(c => LICENSE_NAMES[c]).join(', ')})`}
              >
                <span className={`text-xs font-medium ${colors.text} truncate px-1`}>
                  {segment.modes.join('/')}
                </span>
              </div>
            );
          })}
        </div>
      ))}

      {/* Frequency scale */}
      <div className="flex justify-between text-xs text-gray-500 px-1">
        <span>{band.range[0].toFixed(3)}</span>
        <span>{((band.range[0] + band.range[1]) / 2).toFixed(3)}</span>
        <span>{band.range[1].toFixed(3)} MHz</span>
      </div>
    </div>
  );
}
