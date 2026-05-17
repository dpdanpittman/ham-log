export default function QsoTable({ qsos, loading, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading...</p>
      </div>
    );
  }

  if (qsos.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        <p>No QSOs found. Start logging your contacts!</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Date</th>
            <th className="hidden sm:table-cell px-4 py-3 text-left text-sm font-semibold text-gray-600">Time</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Callsign</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Band</th>
            <th className="hidden sm:table-cell px-4 py-3 text-left text-sm font-semibold text-gray-600">Mode</th>
            <th className="hidden lg:table-cell px-4 py-3 text-left text-sm font-semibold text-gray-600">RST S/R</th>
            <th className="hidden lg:table-cell px-4 py-3 text-left text-sm font-semibold text-gray-600">Name</th>
            <th className="hidden md:table-cell px-4 py-3 text-left text-sm font-semibold text-gray-600">Location</th>
            <th className="hidden sm:table-cell px-4 py-3 text-left text-sm font-semibold text-gray-600">QSL</th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {qsos.map((qso) => (
            <tr key={qso.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-sm text-gray-900">{qso.date}</td>
              <td className="hidden sm:table-cell px-4 py-3 text-sm text-gray-900">{qso.time_utc}</td>
              <td className="px-4 py-3 text-sm font-mono font-semibold text-blue-600">{qso.callsign}</td>
              <td className="px-4 py-3 text-sm text-gray-900">
                <span className="bg-gray-100 px-2 py-1 rounded">{qso.band}</span>
              </td>
              <td className="hidden sm:table-cell px-4 py-3 text-sm text-gray-900">
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">{qso.mode}</span>
              </td>
              <td className="hidden lg:table-cell px-4 py-3 text-sm text-gray-600">
                {qso.rst_sent || '-'} / {qso.rst_received || '-'}
              </td>
              <td className="hidden lg:table-cell px-4 py-3 text-sm text-gray-900">{qso.name || '-'}</td>
              <td className="hidden md:table-cell px-4 py-3 text-sm text-gray-600">
                {qso.qth || qso.grid_square || qso.country || '-'}
              </td>
              <td className="hidden sm:table-cell px-4 py-3 text-sm">
                <div className="flex gap-1">
                  <span
                    className={`px-1.5 py-0.5 rounded text-xs ${
                      qso.qsl_sent === 'Y'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                    title="QSL Sent"
                  >
                    S
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-xs ${
                      qso.qsl_received === 'Y'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                    title="QSL Received"
                  >
                    R
                  </span>
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-right">
                <button
                  onClick={() => onEdit(qso)}
                  className="text-blue-600 hover:text-blue-800 mr-3"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(qso.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
