import { useState, useEffect } from 'react';
import { qso } from '../utils/api';

const BANDS = ['160m', '80m', '60m', '40m', '30m', '20m', '17m', '15m', '12m', '10m', '6m', '2m', '70cm'];
const MODES = ['SSB', 'LSB', 'USB', 'CW', 'AM', 'FM', 'FT8', 'FT4', 'JS8', 'RTTY', 'PSK31'];

// Field descriptions for help tooltips
const FIELD_HELP = {
  date: 'Date of the contact in UTC. Ham radio uses UTC (Coordinated Universal Time) for consistency across time zones.',
  time_utc: 'Time of the contact in UTC (24-hour format). Convert your local time to UTC.',
  band: 'The amateur radio band used. Common HF bands: 20m (worldwide), 40m (regional/night), 2m (local VHF).',
  mode: 'Transmission mode. SSB = voice, CW = Morse code, FT8/FT4 = digital weak-signal modes.',
  callsign: 'The other station\'s callsign (e.g., W1ABC, VE3XYZ). This uniquely identifies the operator.',
  frequency: 'Exact frequency in MHz (e.g., 14.250). Optional but useful for finding stations again.',
  rst_sent: 'Signal report you gave them. For voice: 1-5 readability + 1-9 strength (59 = loud & clear).',
  rst_received: 'Signal report they gave you. Standard exchange is "59" but log what you actually heard.',
  name: 'The operator\'s name if exchanged during the QSO.',
  qth: 'QTH means "location." Their city, town, or area (e.g., "Boston, MA" or "near London").',
  grid_square: 'Maidenhead grid locator (e.g., FN31pr). A 4 or 6 character code for geographic location.',
  country: 'The DXCC entity/country. Used for award tracking like DXCC.',
  state: 'US state or Canadian province code (e.g., CA, ON). Used for WAS award.',
  power: 'Your transmit power in watts. Useful for QRP (low power) tracking.',
  qsl_sent: 'QSL card status. Y = sent, N = not sent, R = requested. QSL cards confirm contacts.',
  qsl_received: 'Whether you\'ve received their QSL card confirming the contact.',
  notes: 'Any additional info: equipment used, antenna, weather, contest exchange, etc.',
};

function HelpText({ text }) {
  const [expanded, setExpanded] = useState(false);

  const closeHelp = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setExpanded(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setExpanded(!expanded);
        }}
        className="inline-block ml-1 text-gray-400 hover:text-blue-500 focus:outline-none align-middle"
        aria-label="Help"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>
      {expanded && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black bg-opacity-25"
          onClick={closeHelp}
          onTouchEnd={closeHelp}
        >
          <div
            className="bg-gray-800 text-white text-sm rounded-lg shadow-xl p-4 max-w-sm w-full mx-4"
            onClick={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
          >
            <p className="leading-relaxed">{text}</p>
            <button
              type="button"
              onClick={closeHelp}
              onTouchEnd={closeHelp}
              className="mt-3 w-full py-3 bg-gray-700 hover:bg-gray-600 active:bg-gray-500 rounded text-sm font-medium transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function getCurrentUtcDate() {
  return new Date().toISOString().split('T')[0];
}

function getCurrentUtcTime() {
  const now = new Date();
  return `${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')}`;
}

export default function QsoForm({ qso: editQso, onSave, onClose }) {
  const [form, setForm] = useState({
    date: getCurrentUtcDate(),
    time_utc: getCurrentUtcTime(),
    frequency: '',
    band: '20m',
    mode: 'SSB',
    callsign: '',
    rst_sent: '59',
    rst_received: '59',
    name: '',
    qth: '',
    grid_square: '',
    country: '',
    state: '',
    power: '',
    notes: '',
    qsl_sent: 'N',
    qsl_received: 'N',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [duplicate, setDuplicate] = useState(null);

  useEffect(() => {
    if (editQso) {
      setForm({
        date: editQso.date || getCurrentUtcDate(),
        time_utc: editQso.time_utc || getCurrentUtcTime(),
        frequency: editQso.frequency || '',
        band: editQso.band || '20m',
        mode: editQso.mode || 'SSB',
        callsign: editQso.callsign || '',
        rst_sent: editQso.rst_sent || '59',
        rst_received: editQso.rst_received || '59',
        name: editQso.name || '',
        qth: editQso.qth || '',
        grid_square: editQso.grid_square || '',
        country: editQso.country || '',
        state: editQso.state || '',
        power: editQso.power || '',
        notes: editQso.notes || '',
        qsl_sent: editQso.qsl_sent || 'N',
        qsl_received: editQso.qsl_received || 'N',
      });
    }
  }, [editQso]);

  // Check for duplicates when key fields change
  useEffect(() => {
    if (!editQso && form.callsign && form.date && form.band && form.mode) {
      const timer = setTimeout(async () => {
        try {
          const result = await qso.checkDuplicate({
            date: form.date,
            callsign: form.callsign,
            band: form.band,
            mode: form.mode,
          });
          setDuplicate(result.isDuplicate ? result.existingQso : null);
        } catch {
          // Ignore errors
        }
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setDuplicate(null);
    }
  }, [form.callsign, form.date, form.band, form.mode, editQso]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      await onSave(form);
    } catch (err) {
      setError(err.message || 'Failed to save QSO');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">
              {editQso ? 'Edit QSO' : 'New QSO'}
            </h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">
              &times;
            </button>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {duplicate && (
            <div className="mb-4 bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded">
              Possible duplicate: You already have a QSO with {duplicate.callsign} on {duplicate.date} ({duplicate.band} {duplicate.mode})
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Date/Time Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date *<HelpText text={FIELD_HELP.date} />
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Time (UTC) *<HelpText text={FIELD_HELP.time_utc} />
                </label>
                <input
                  type="time"
                  value={form.time_utc}
                  onChange={(e) => updateField('time_utc', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Band *<HelpText text={FIELD_HELP.band} />
                </label>
                <select
                  value={form.band}
                  onChange={(e) => updateField('band', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  required
                >
                  {BANDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mode *<HelpText text={FIELD_HELP.mode} />
                </label>
                <select
                  value={form.mode}
                  onChange={(e) => updateField('mode', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  required
                >
                  {MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Callsign and Frequency */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Callsign *<HelpText text={FIELD_HELP.callsign} />
                </label>
                <input
                  type="text"
                  value={form.callsign}
                  onChange={(e) => updateField('callsign', e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-lg"
                  placeholder="e.g., W1ABC"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frequency (MHz)<HelpText text={FIELD_HELP.frequency} />
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={form.frequency}
                  onChange={(e) => updateField('frequency', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="e.g., 14.250"
                />
              </div>
            </div>

            {/* RST */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  RST Sent<HelpText text={FIELD_HELP.rst_sent} />
                </label>
                <input
                  type="text"
                  value={form.rst_sent}
                  onChange={(e) => updateField('rst_sent', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="59"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  RST Received<HelpText text={FIELD_HELP.rst_received} />
                </label>
                <input
                  type="text"
                  value={form.rst_received}
                  onChange={(e) => updateField('rst_received', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="59"
                />
              </div>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name<HelpText text={FIELD_HELP.name} />
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  QTH (Location)<HelpText text={FIELD_HELP.qth} />
                </label>
                <input
                  type="text"
                  value={form.qth}
                  onChange={(e) => updateField('qth', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>

            {/* Location Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Grid Square<HelpText text={FIELD_HELP.grid_square} />
                </label>
                <input
                  type="text"
                  value={form.grid_square}
                  onChange={(e) => updateField('grid_square', e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                  placeholder="FN31"
                  maxLength={6}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country<HelpText text={FIELD_HELP.country} />
                </label>
                <input
                  type="text"
                  value={form.country}
                  onChange={(e) => updateField('country', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State/Province<HelpText text={FIELD_HELP.state} />
                </label>
                <input
                  type="text"
                  value={form.state}
                  onChange={(e) => updateField('state', e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  maxLength={2}
                />
              </div>
            </div>

            {/* Power and QSL */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Power (W)<HelpText text={FIELD_HELP.power} />
                </label>
                <input
                  type="number"
                  value={form.power}
                  onChange={(e) => updateField('power', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  QSL Sent<HelpText text={FIELD_HELP.qsl_sent} />
                </label>
                <select
                  value={form.qsl_sent}
                  onChange={(e) => updateField('qsl_sent', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="N">No</option>
                  <option value="Y">Yes</option>
                  <option value="R">Requested</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  QSL Received<HelpText text={FIELD_HELP.qsl_received} />
                </label>
                <select
                  value={form.qsl_received}
                  onChange={(e) => updateField('qsl_received', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="N">No</option>
                  <option value="Y">Yes</option>
                </select>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes<HelpText text={FIELD_HELP.notes} />
              </label>
              <textarea
                value={form.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                rows={2}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400"
              >
                {saving ? 'Saving...' : editQso ? 'Update' : 'Save QSO'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
