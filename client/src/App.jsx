import { useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Login from './pages/Login';
import Register from './pages/Register';
import Setup from './pages/Setup';
import LogBook from './pages/LogBook';
import Dashboard from './pages/Dashboard';
import MapView from './pages/MapView';
import Awards from './pages/Awards';
import Settings from './pages/Settings';
import Guide from './pages/Guide';
import Resources from './pages/Resources';
import BandPlan from './pages/BandPlan';
import BandDetail from './pages/BandDetail';
import OtherServices from './pages/OtherServices';
import Calculators from './pages/Calculators';
import Propagation from './pages/Propagation';
import CallsignLookup from './pages/CallsignLookup';
import IssTracker from './pages/IssTracker';
import Contests from './pages/Contests';
import News from './pages/News';
import Repeaters from './pages/Repeaters';

function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
}

function NavDropdown({ label, icon, items, location, onItemClick }) {
  const [open, setOpen] = useState(false);
  const isActive = items.some(item => location.pathname === item.path || location.pathname.startsWith(item.path + '/'));

  return (
    <div className="relative" onMouseLeave={() => setOpen(false)}>
      <button
        onMouseEnter={() => setOpen(true)}
        onClick={() => setOpen(!open)}
        className={`px-3 py-3 text-sm font-medium transition-colors flex items-center gap-1 ${
          isActive ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
        }`}
      >
        <span>{icon}</span>
        {label}
        <svg className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 bg-white shadow-lg rounded-lg border border-gray-200 py-2 min-w-[180px] z-50">
          {items.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => { setOpen(false); onItemClick?.(); }}
              className={`block px-4 py-2 text-sm ${
                location.pathname === item.path
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="mr-2">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function MobileNavSection({ label, icon, items, location, onItemClick, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const isActive = items.some(item => location.pathname === item.path);

  return (
    <div className="mb-2">
      <button
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between px-4 py-2 text-sm font-semibold uppercase tracking-wide ${
          isActive ? 'text-blue-600' : 'text-gray-500'
        }`}
      >
        <span><span className="mr-2">{icon}</span>{label}</span>
        <svg className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="ml-4">
          {items.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={onItemClick}
              className={`block px-4 py-2.5 text-base font-medium rounded-lg ${
                location.pathname === item.path
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span className="mr-2">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const coreItems = [
    { path: '/', label: 'Log Book', icon: '📒' },
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/map', label: 'Map', icon: '🗺️' },
    { path: '/awards', label: 'Awards', icon: '🏆' },
  ];

  const liveItems = [
    { path: '/propagation', label: 'Propagation', icon: '☀️' },
    { path: '/iss', label: 'ISS Tracker', icon: '🛰️' },
  ];

  const referenceItems = [
    { path: '/bandplan', label: 'Band Plan', icon: '📡' },
    { path: '/repeaters', label: 'Repeaters', icon: '📻' },
    { path: '/services', label: 'Other Services', icon: '🔗' },
    { path: '/callsign', label: 'Callsign Lookup', icon: '🔍' },
    { path: '/calculators', label: 'Calculators', icon: '🔧' },
    { path: '/guide', label: 'Guide', icon: '📖' },
    { path: '/resources', label: 'Resources', icon: '📚' },
  ];

  const communityItems = [
    { path: '/contests', label: 'Contests', icon: '🏅' },
    { path: '/news', label: 'News', icon: '📰' },
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-blue-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2 sm:gap-4">
            <h1 className="text-lg sm:text-xl font-bold">HamHub</h1>
            {user?.callsign && (
              <span className="hidden sm:inline bg-blue-800 px-3 py-1 rounded-full text-sm font-mono">
                {user.callsign}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={logout}
              className="text-sm bg-blue-800 hover:bg-blue-900 px-3 sm:px-4 py-2 rounded transition-colors"
            >
              Logout
            </button>
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded hover:bg-blue-800"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Navigation */}
      <nav className="hidden lg:block bg-white shadow">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center">
            {/* Core items - always visible */}
            {coreItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-3 text-sm font-medium transition-colors ${
                  location.pathname === item.path
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                <span className="mr-1">{item.icon}</span>
                {item.label}
              </Link>
            ))}

            {/* Dropdowns */}
            <NavDropdown label="Live" icon="📡" items={liveItems} location={location} />
            <NavDropdown label="Reference" icon="📚" items={referenceItems} location={location} />
            <NavDropdown label="Community" icon="👥" items={communityItems} location={location} />

            {/* Settings - always visible */}
            <Link
              to="/settings"
              className={`px-3 py-3 text-sm font-medium transition-colors ml-auto ${
                location.pathname === '/settings'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <span className="mr-1">⚙️</span>
              Settings
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav className="lg:hidden bg-white shadow-lg border-t border-gray-200 max-h-[80vh] overflow-y-auto">
          <div className="px-2 py-3">
            {/* Core Section */}
            <MobileNavSection
              label="Core"
              icon="📒"
              items={coreItems}
              location={location}
              onItemClick={closeMobileMenu}
              defaultOpen={true}
            />

            {/* Live Section */}
            <MobileNavSection
              label="Live Data"
              icon="📡"
              items={liveItems}
              location={location}
              onItemClick={closeMobileMenu}
            />

            {/* Reference Section */}
            <MobileNavSection
              label="Reference"
              icon="📚"
              items={referenceItems}
              location={location}
              onItemClick={closeMobileMenu}
            />

            {/* Community Section */}
            <MobileNavSection
              label="Community"
              icon="👥"
              items={communityItems}
              location={location}
              onItemClick={closeMobileMenu}
            />

            {/* Settings */}
            <div className="border-t border-gray-200 mt-2 pt-2">
              <Link
                to="/settings"
                onClick={closeMobileMenu}
                className={`block px-4 py-3 text-base font-medium rounded-lg ${
                  location.pathname === '/settings'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span className="mr-2">⚙️</span>
                Settings
              </Link>
            </div>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}

export default function App() {
  const { setupRequired, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (setupRequired) {
    return <Setup />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout>
              <LogBook />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/map"
        element={
          <PrivateRoute>
            <Layout>
              <MapView />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/awards"
        element={
          <PrivateRoute>
            <Layout>
              <Awards />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/guide"
        element={
          <PrivateRoute>
            <Layout>
              <Guide />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/resources"
        element={
          <PrivateRoute>
            <Layout>
              <Resources />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <PrivateRoute>
            <Layout>
              <Settings />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/bandplan"
        element={
          <PrivateRoute>
            <Layout>
              <BandPlan />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/band/:band"
        element={
          <PrivateRoute>
            <Layout>
              <BandDetail />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/services"
        element={
          <PrivateRoute>
            <Layout>
              <OtherServices />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/calculators"
        element={
          <PrivateRoute>
            <Layout>
              <Calculators />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/propagation"
        element={
          <PrivateRoute>
            <Layout>
              <Propagation />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/callsign"
        element={
          <PrivateRoute>
            <Layout>
              <CallsignLookup />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/iss"
        element={
          <PrivateRoute>
            <Layout>
              <IssTracker />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/contests"
        element={
          <PrivateRoute>
            <Layout>
              <Contests />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/news"
        element={
          <PrivateRoute>
            <Layout>
              <News />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/repeaters"
        element={
          <PrivateRoute>
            <Layout>
              <Repeaters />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
