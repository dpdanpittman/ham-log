import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { settings, adif, admin } from '../utils/api';

export default function Settings() {
  const { user, updateProfile, isAdmin } = useAuth();
  const [callsign, setCallsign] = useState('');
  const [gridSquare, setGridSquare] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Admin state
  const [invites, setInvites] = useState([]);
  const [loadingInvites, setLoadingInvites] = useState(false);
  const [creatingInvite, setCreatingInvite] = useState(false);

  useEffect(() => {
    if (user) {
      setCallsign(user.callsign || '');
      setGridSquare(user.grid_square || '');
    }
  }, [user]);

  // Load invites for admin users
  useEffect(() => {
    if (isAdmin) {
      loadInvites();
    }
  }, [isAdmin]);

  async function loadInvites() {
    setLoadingInvites(true);
    try {
      const data = await admin.listInvites();
      setInvites(data);
    } catch (err) {
      console.error('Failed to load invites:', err);
    } finally {
      setLoadingInvites(false);
    }
  }

  async function handleCreateInvite() {
    setCreatingInvite(true);
    setError('');
    try {
      const newInvite = await admin.createInvite();
      setInvites([newInvite, ...invites]);
      setMessage('Invite code created successfully');
    } catch (err) {
      setError(err.message || 'Failed to create invite code');
    } finally {
      setCreatingInvite(false);
    }
  }

  async function handleDeleteInvite(id) {
    if (!confirm('Are you sure you want to delete this invite code?')) return;
    try {
      await admin.deleteInvite(id);
      setInvites(invites.filter(i => i.id !== id));
      setMessage('Invite code deleted');
    } catch (err) {
      setError(err.message || 'Failed to delete invite code');
    }
  }

  function copyToClipboard(code) {
    navigator.clipboard.writeText(code);
    setMessage(`Copied ${code} to clipboard`);
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);

    try {
      await updateProfile({ callsign, gridSquare });
      setMessage('Profile updated successfully');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setMessage('');
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({ currentPassword, newPassword });
      setMessage('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  }

  async function handleExportAll() {
    try {
      await adif.export();
    } catch (err) {
      setError('Export failed: ' + err.message);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-bold text-gray-800">Settings</h2>

      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Station Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Station Information</h3>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your Callsign
            </label>
            <input
              type="text"
              value={callsign}
              onChange={(e) => setCallsign(e.target.value.toUpperCase())}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg font-mono"
              placeholder="W1ABC"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Grid Square
            </label>
            <input
              type="text"
              value={gridSquare}
              onChange={(e) => setGridSquare(e.target.value.toUpperCase())}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg font-mono"
              placeholder="FN31"
              maxLength={6}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-400"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Change Password</h3>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Current Password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-400"
          >
            {saving ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Data Management</h3>
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Export All Data</h4>
            <p className="text-sm text-gray-600 mb-3">
              Download your entire logbook as an ADIF file for backup or use with other software.
            </p>
            <button
              onClick={handleExportAll}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300"
            >
              Export ADIF
            </button>
          </div>
        </div>
      </div>

      {/* Invite Codes - Admin Only */}
      {isAdmin && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Invite Codes</h3>
            <button
              onClick={handleCreateInvite}
              disabled={creatingInvite}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 text-sm"
            >
              {creatingInvite ? 'Creating...' : '+ Generate Code'}
            </button>
          </div>

          <p className="text-sm text-gray-600 mb-4">
            Share invite codes with people to allow them to create accounts.
          </p>

          {loadingInvites ? (
            <div className="text-center py-4 text-gray-500">Loading...</div>
          ) : invites.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              No invite codes yet. Generate one to invite someone!
            </div>
          ) : (
            <div className="space-y-2">
              {invites.map((invite) => (
                <div
                  key={invite.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    invite.status === 'used'
                      ? 'bg-gray-50 border-gray-200'
                      : invite.status === 'expired'
                      ? 'bg-red-50 border-red-200'
                      : 'bg-green-50 border-green-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <code className="font-mono text-lg font-bold">{invite.code}</code>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        invite.status === 'used'
                          ? 'bg-gray-200 text-gray-600'
                          : invite.status === 'expired'
                          ? 'bg-red-200 text-red-700'
                          : 'bg-green-200 text-green-700'
                      }`}
                    >
                      {invite.status}
                    </span>
                    {invite.used_by_username && (
                      <span className="text-sm text-gray-500">
                        Used by {invite.used_by_username}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {invite.status === 'available' && (
                      <>
                        <button
                          onClick={() => copyToClipboard(invite.code)}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Copy
                        </button>
                        <button
                          onClick={() => handleDeleteInvite(invite.id)}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* About */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">About HamHub</h3>
        <div className="text-sm text-gray-600 space-y-2">
          <p><strong>Version:</strong> 1.1.0</p>
          <p><strong>ADIF Version:</strong> 3.1.4</p>
          <p className="pt-2">
            HamHub is a self-hosted amateur radio station management application.
            Built with React, Express, and SQLite.
          </p>
        </div>
      </div>
    </div>
  );
}
