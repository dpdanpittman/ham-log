import { useState, useEffect } from 'react';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Contests' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
];

export default function Contests() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('month');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchContests = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/feeds/contests');
      if (!response.ok) throw new Error('Failed to fetch contests');

      const data = await response.json();
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContests();
  }, []);

  // Filter events
  const filteredEvents = events.filter((event) => {
    const eventDate = new Date(event.start);
    const now = new Date();

    // Time filter
    if (filter === 'week') {
      const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      if (eventDate > weekFromNow) return false;
    } else if (filter === 'month') {
      const monthFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      if (eventDate > monthFromNow) return false;
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        event.title.toLowerCase().includes(query) ||
        (event.description && event.description.toLowerCase().includes(query))
      );
    }

    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading contest calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Contest Calendar</h2>
          <p className="text-gray-600 text-sm mt-1">
            Upcoming amateur radio contests and operating events
          </p>
        </div>
        <button
          onClick={fetchContests}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Time Filter */}
          <div className="flex gap-2">
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === option.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search contests..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Contest List */}
      <div className="space-y-4">
        {filteredEvents.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
            No contests found matching your criteria.
          </div>
        ) : (
          filteredEvents.map((event, idx) => (
            <ContestCard key={idx} event={event} />
          ))
        )}
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <svg className="w-6 h-6 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="font-medium text-blue-800">About Contests</h4>
            <p className="text-blue-700 text-sm mt-1">
              Amateur radio contests are events where operators try to make as many contacts as possible
              in a given time period. They're a great way to improve your operating skills and work new
              stations. Data provided by the{' '}
              <a href="https://www.contestcalendar.com/" target="_blank" rel="noopener noreferrer" className="underline">
                WA7BNM Contest Calendar
              </a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContestCard({ event }) {
  const [expanded, setExpanded] = useState(false);

  const startDate = new Date(event.start);
  const endDate = event.end ? new Date(event.end) : null;

  const isToday = () => {
    const now = new Date();
    return startDate.toDateString() === now.toDateString();
  };

  const isThisWeek = () => {
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return startDate <= weekFromNow;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div
        className="p-4 cursor-pointer hover:bg-gray-50"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              {isToday() && (
                <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs font-medium rounded">
                  Today
                </span>
              )}
              {!isToday() && isThisWeek() && (
                <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                  This Week
                </span>
              )}
            </div>
            <h3 className="font-semibold text-gray-800">{event.title}</h3>
            <p className="text-sm text-gray-600 mt-1">
              {formatDate(startDate)}
              {endDate && startDate.toDateString() !== endDate.toDateString() && (
                <> - {formatDate(endDate)}</>
              )}
            </p>
          </div>

          <div className="text-right">
            <div className="text-sm font-mono text-blue-600">
              {formatTime(startDate)}
            </div>
            <svg
              className={`w-5 h-5 text-gray-400 transition-transform mt-2 ${expanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-200 pt-4 bg-gray-50">
          {event.description && (
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Details</h4>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{event.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Start:</span>
              <p className="font-medium">{formatDate(startDate)} {formatTime(startDate)}</p>
            </div>
            {endDate && (
              <div>
                <span className="text-gray-500">End:</span>
                <p className="font-medium">{formatDate(endDate)} {formatTime(endDate)}</p>
              </div>
            )}
          </div>

          {event.url && (
            <div className="mt-4">
              <a
                href={event.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline text-sm"
                onClick={(e) => e.stopPropagation()}
              >
                View Contest Rules &rarr;
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
