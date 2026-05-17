import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function Setup() {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [callsign, setCallsign] = useState('');
  const [gridSquare, setGridSquare] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setup } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (step === 1) {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
      setStep(2);
      return;
    }

    setLoading(true);
    try {
      await setup(username, password, callsign || null, gridSquare || null);
    } catch (err) {
      setError(err.message || 'Setup failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center px-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">HamHub Setup</h1>
          <p className="text-gray-600 mt-2">
            {step === 1 ? 'Create your account' : 'Station information'}
          </p>
          <div className="flex justify-center mt-4 gap-2">
            <div className={`h-2 w-8 rounded ${step >= 1 ? 'bg-blue-600' : 'bg-gray-300'}`} />
            <div className={`h-2 w-8 rounded ${step >= 2 ? 'bg-blue-600' : 'bg-gray-300'}`} />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {step === 1 ? (
            <>
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label htmlFor="callsign" className="block text-sm font-medium text-gray-700 mb-1">
                  Your Callsign (optional)
                </label>
                <input
                  type="text"
                  id="callsign"
                  value={callsign}
                  onChange={(e) => setCallsign(e.target.value.toUpperCase())}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                  placeholder="e.g., W1ABC"
                />
              </div>

              <div>
                <label htmlFor="gridSquare" className="block text-sm font-medium text-gray-700 mb-1">
                  Grid Square (optional)
                </label>
                <input
                  type="text"
                  id="gridSquare"
                  value={gridSquare}
                  onChange={(e) => setGridSquare(e.target.value.toUpperCase())}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                  placeholder="e.g., FN31"
                  maxLength={6}
                />
              </div>

              <p className="text-sm text-gray-500">
                You can update this information later in settings.
              </p>
            </>
          )}

          <div className="flex gap-3">
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Back
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-blue-400"
            >
              {loading ? 'Setting up...' : step === 1 ? 'Next' : 'Complete Setup'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
