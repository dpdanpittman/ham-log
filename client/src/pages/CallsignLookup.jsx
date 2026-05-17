import { useState, useEffect } from 'react';

const LICENSE_CLASSES = {
  T: { name: 'Technician', color: 'bg-green-100 text-green-800' },
  G: { name: 'General', color: 'bg-blue-100 text-blue-800' },
  A: { name: 'Advanced', color: 'bg-purple-100 text-purple-800' },
  E: { name: 'Extra', color: 'bg-red-100 text-red-800' },
  N: { name: 'Novice', color: 'bg-yellow-100 text-yellow-800' },
};

export default function CallsignLookup() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recentSearches, setRecentSearches] = useState([]);

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentCallsigns');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  const saveRecentSearch = (callsign, data) => {
    const newSearches = [
      { callsign, name: data.name, timestamp: Date.now() },
      ...recentSearches.filter(s => s.callsign !== callsign),
    ].slice(0, 10);
    setRecentSearches(newSearches);
    localStorage.setItem('recentCallsigns', JSON.stringify(newSearches));
  };

  const handleSearch = async (searchCall = query) => {
    const callsign = searchCall.toUpperCase().trim();
    if (!callsign) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`/api/callsign/${callsign}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Callsign not found');
      }

      setResult(data);
      saveRecentSearch(callsign, data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch();
  };

  const clearRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentCallsigns');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Callsign Lookup</h2>
        <p className="text-gray-600 text-sm mt-1">
          Search the FCC amateur radio database
        </p>
      </div>

      {/* Search Form */}
      <div className="bg-white rounded-lg shadow p-6">
        <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value.toUpperCase())}
            placeholder="Enter callsign (e.g., W1AW)"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-lg font-mono uppercase focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            maxLength={10}
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Searching
              </span>
            ) : (
              'Search'
            )}
          </button>
        </form>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* Header with callsign */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-3xl font-bold font-mono">{result.callsign}</h3>
                <p className="text-blue-100 text-lg mt-1">{result.name}</p>
              </div>
              {result.operClass && (
                <div className={`px-4 py-2 rounded-lg font-medium ${LICENSE_CLASSES[result.operClass]?.color || 'bg-gray-100 text-gray-800'}`}>
                  {LICENSE_CLASSES[result.operClass]?.name || result.operClass} Class
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Address */}
              {result.address && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Address</h4>
                  <div className="text-gray-800">
                    {result.address.line1 && <p>{result.address.line1}</p>}
                    {result.address.line2 && <p>{result.address.line2}</p>}
                    {result.address.attn && <p>{result.address.attn}</p>}
                  </div>
                </div>
              )}

              {/* Location */}
              {result.location && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Location</h4>
                  <div className="text-gray-800 space-y-1">
                    {result.location.gridsquare && (
                      <p>
                        <span className="text-gray-500">Grid Square:</span>{' '}
                        <span className="font-mono font-medium">{result.location.gridsquare}</span>
                      </p>
                    )}
                    {result.location.latitude && result.location.longitude && (
                      <p>
                        <span className="text-gray-500">Coordinates:</span>{' '}
                        <span className="font-mono">
                          {parseFloat(result.location.latitude).toFixed(4)}, {parseFloat(result.location.longitude).toFixed(4)}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* License Info */}
              <div>
                <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">License Information</h4>
                <div className="text-gray-800 space-y-1">
                  {result.grantDate && (
                    <p>
                      <span className="text-gray-500">Grant Date:</span>{' '}
                      {new Date(result.grantDate).toLocaleDateString()}
                    </p>
                  )}
                  {result.expiryDate && (
                    <p>
                      <span className="text-gray-500">Expiry Date:</span>{' '}
                      {new Date(result.expiryDate).toLocaleDateString()}
                    </p>
                  )}
                  {result.frn && (
                    <p>
                      <span className="text-gray-500">FRN:</span>{' '}
                      <span className="font-mono">{result.frn}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Other Info */}
              {result.previousCallsign && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Previous Callsign</h4>
                  <p className="font-mono text-gray-800">{result.previousCallsign}</p>
                </div>
              )}
            </div>

            {/* Action Links */}
            <div className="mt-6 pt-6 border-t border-gray-200 flex flex-wrap gap-3">
              <a
                href={`https://www.qrz.com/db/${result.callsign}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
              >
                View on QRZ.com
              </a>
              <a
                href={`https://wireless2.fcc.gov/UlsApp/LicArchive/archiveSearch.jsp?criteria=callsign&value=${result.callsign}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
              >
                FCC License Archive
              </a>
            </div>
          </div>

          {/* Cache Info */}
          {result.cached && (
            <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
              Cached data ({Math.round(result.cacheAge / 60)} minutes ago)
            </div>
          )}
        </div>
      )}

      {/* Recent Searches */}
      {recentSearches.length > 0 && !result && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Recent Searches</h3>
            <button
              onClick={clearRecent}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {recentSearches.map((search) => (
              <button
                key={search.callsign}
                onClick={() => {
                  setQuery(search.callsign);
                  handleSearch(search.callsign);
                }}
                className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 text-left"
              >
                <div className="font-mono font-medium text-blue-600">{search.callsign}</div>
                {search.name && (
                  <div className="text-xs text-gray-500 truncate">{search.name}</div>
                )}
              </button>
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
            <h4 className="font-medium text-blue-800">About Callsign Lookup</h4>
            <p className="text-blue-700 text-sm mt-1">
              This tool searches the FCC amateur radio license database. Data is provided by{' '}
              <a href="https://callook.info" target="_blank" rel="noopener noreferrer" className="underline">
                Callook.info
              </a>
              . Only US callsigns are currently supported. Results are cached for 24 hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
