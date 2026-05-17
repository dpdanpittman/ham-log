import { useState, useEffect, useCallback } from 'react';
import { qso, adif } from '../utils/api';
import QsoForm from '../components/QsoForm';
import QsoTable from '../components/QsoTable';

export default function LogBook() {
  const [qsos, setQsos] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [editingQso, setEditingQso] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({
    band: '',
    mode: '',
    callsign: '',
    startDate: '',
    endDate: '',
  });
  const [page, setPage] = useState(0);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const limit = 50;

  const loadQsos = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        limit,
        offset: page * limit,
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v)),
      };
      const data = await qso.list(params);
      setQsos(data.qsos);
      setTotal(data.total);
    } catch (error) {
      console.error('Failed to load QSOs:', error);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    loadQsos();
  }, [loadQsos]);

  async function handleSave(data) {
    try {
      if (editingQso) {
        await qso.update(editingQso.id, data);
      } else {
        await qso.create(data);
      }
      setShowForm(false);
      setEditingQso(null);
      loadQsos();
    } catch (error) {
      throw error;
    }
  }

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this QSO?')) return;
    try {
      await qso.delete(id);
      loadQsos();
    } catch (error) {
      console.error('Failed to delete QSO:', error);
    }
  }

  function handleEdit(qsoData) {
    setEditingQso(qsoData);
    setShowForm(true);
  }

  async function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);
    try {
      const result = await adif.import(file);
      setImportResult(result);
      loadQsos();
    } catch (error) {
      setImportResult({ error: error.message });
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  }

  async function handleExport() {
    try {
      await adif.export(filters);
    } catch (error) {
      console.error('Export failed:', error);
    }
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Log Book</h2>
        <div className="flex flex-wrap gap-2">
          <label className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors cursor-pointer">
            {importing ? 'Importing...' : 'Import ADIF'}
            <input
              type="file"
              accept=".adi,.adif"
              onChange={handleImport}
              className="hidden"
              disabled={importing}
            />
          </label>
          <button
            onClick={handleExport}
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors"
          >
            Export ADIF
          </button>
          <button
            onClick={() => {
              setEditingQso(null);
              setShowForm(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            + New QSO
          </button>
        </div>
      </div>

      {/* Import Result */}
      {importResult && (
        <div
          className={`p-4 rounded-lg ${
            importResult.error
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}
        >
          {importResult.error ? (
            <p>Import failed: {importResult.error}</p>
          ) : (
            <p>
              Imported {importResult.imported} QSOs, skipped {importResult.skipped} (duplicates or errors)
            </p>
          )}
          <button
            onClick={() => setImportResult(null)}
            className="text-sm underline mt-1"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Band</label>
            <select
              value={filters.band}
              onChange={(e) => {
                setFilters({ ...filters, band: e.target.value });
                setPage(0);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">All Bands</option>
              {['160m', '80m', '40m', '30m', '20m', '17m', '15m', '12m', '10m', '6m', '2m', '70cm'].map(
                (b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mode</label>
            <select
              value={filters.mode}
              onChange={(e) => {
                setFilters({ ...filters, mode: e.target.value });
                setPage(0);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">All Modes</option>
              {['SSB', 'CW', 'FT8', 'FT4', 'AM', 'FM', 'RTTY', 'PSK31'].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Callsign</label>
            <input
              type="text"
              value={filters.callsign}
              onChange={(e) => {
                setFilters({ ...filters, callsign: e.target.value.toUpperCase() });
                setPage(0);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              placeholder="Search..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => {
                setFilters({ ...filters, startDate: e.target.value });
                setPage(0);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => {
                setFilters({ ...filters, endDate: e.target.value });
                setPage(0);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* QSO Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <QsoTable qsos={qsos} loading={loading} onEdit={handleEdit} onDelete={handleDelete} />

        {/* Pagination */}
        {total > limit && (
          <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing {page * limit + 1} - {Math.min((page + 1) * limit, total)} of {total}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 0}
                className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages - 1}
                className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* QSO Form Modal */}
      {showForm && (
        <QsoForm
          qso={editingQso}
          onSave={handleSave}
          onClose={() => {
            setShowForm(false);
            setEditingQso(null);
          }}
        />
      )}
    </div>
  );
}
