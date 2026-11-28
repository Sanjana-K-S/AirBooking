import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';
import './responsive.css';

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const emptyAuth = {
  username: '',
  email: '',
  password: '',
  first_name: '',
  last_name: '',
  phone: '',
};

const emptyFlight = {
  flight_number: '',
  airline: '',
  departure_airport: '',
  arrival_airport: '',
  departure_city: '',
  arrival_city: '',
  departure_time: '',
  arrival_time: '',
  price: '',
  total_seats: '',
  available_seats: '',
  status: 'scheduled',
};

const destinations = [
  {
    city: 'Dubai',
    country: 'United Arab Emirates',
    code: 'DXB',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=85',
  },
  {
    city: 'Singapore',
    country: 'Singapore',
    code: 'SIN',
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=85',
  },
  {
    city: 'London',
    country: 'United Kingdom',
    code: 'LHR',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=85',
  },
  {
    city: 'Maldives',
    country: 'Maldives',
    code: 'MLE',
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=85',
  },
];

function getList(data) {
  if (Array.isArray(data)) return data;
  return data?.results || data?.data || [];
}

function money(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`;
}

function dateText(value) {
  if (!value) return '—';

  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function dateTimeText(value) {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function errorText(error) {
  const data = error.response?.data;

  if (!data) return 'Something went wrong. Please try again.';
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  if (data.error) return data.error;
  if (data.message) return data.message;

  return Object.entries(data)
    .map(([key, value]) =>
      `${key}: ${Array.isArray(value) ? value.join(', ') : value}`
    )
    .join(' | ');
}

function Status({ value }) {
  const status = String(value || 'pending').toLowerCase();

  return (
    <span className={`status status-${status}`}>
      {value || 'Pending'}
    </span>
  );
}

/*
 * AuthScreen is outside App to preserve input focus
 * while the user types.
 */
function AuthScreen({
  auth,
  setAuth,
  authMode,
  setAuthMode,
  loading,
  handleAuth,
}) {
  return (
    <section className="auth-layout">
      <div className="auth-side">
        <span className="eyebrow">AIRBOOKING</span>

        <h1>
          Your next journey
          <br />
          is one step away.
        </h1>

        <p>
          Sign in to manage your flights and bookings.
        </p>
      </div>

      <form
        className="auth-card"
        onSubmit={handleAuth}
      >
        <h2>
          {authMode === 'login'
            ? 'Welcome back'
            : 'Create account'}
        </h2>

        <p>
          {authMode === 'login'
            ? 'Sign in to continue to AirBooking.'
            : 'Register to start booking flights.'}
        </p>

        {authMode === 'register' && (
          <>
            <label>
              First name
              <input
                value={auth.first_name}
                onChange={(e) =>
                  setAuth((previous) => ({
                    ...previous,
                    first_name: e.target.value,
                  }))
                }
                placeholder="First name"
                required
              />
            </label>

            <label>
              Last name
              <input
                value={auth.last_name}
                onChange={(e) =>
                  setAuth((previous) => ({
                    ...previous,
                    last_name: e.target.value,
                  }))
                }
                placeholder="Last name"
                required
              />
            </label>

            <label>
              Email address
              <input
                type="email"
                value={auth.email}
                onChange={(e) =>
                  setAuth((previous) => ({
                    ...previous,
                    email: e.target.value,
                  }))
                }
                placeholder="Email address"
                required
              />
            </label>

            <label>
              Phone number
              <input
                value={auth.phone}
                onChange={(e) =>
                  setAuth((previous) => ({
                    ...previous,
                    phone: e.target.value,
                  }))
                }
                placeholder="Phone number"
                required
              />
            </label>
          </>
        )}

        <label>
          Username
          <input
            value={auth.username}
            onChange={(e) =>
              setAuth((previous) => ({
                ...previous,
                username: e.target.value,
              }))
            }
            placeholder="Enter username"
            required
            autoComplete="username"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={auth.password}
            onChange={(e) =>
              setAuth((previous) => ({
                ...previous,
                password: e.target.value,
              }))
            }
            placeholder="Enter password"
            required
            autoComplete={
              authMode === 'login'
                ? 'current-password'
                : 'new-password'
            }
          />
        </label>

        <button
          type="submit"
          className="primary-button auth-submit"
          disabled={loading}
        >
          {loading
            ? 'Please wait...'
            : authMode === 'login'
              ? 'Sign in'
              : 'Create account'}
        </button>

        <p className="auth-switch">
          {authMode === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}
          {' '}
          <button
            type="button"
            onClick={() => {
              setAuthMode(
                authMode === 'login' ? 'register' : 'login'
              );
              setAuth(emptyAuth);
            }}
          >
            {authMode === 'login'
              ? 'Register'
              : 'Sign in'}
          </button>
        </p>
      </form>
    </section>
  );
}

function App() {
  const [token, setToken] = useState(
    localStorage.getItem('access') || ''
  );

  const [user, setUser] = useState(null);
  const [page, setPage] = useState('home');
  const [authMode, setAuthMode] = useState('login');
  const [auth, setAuth] = useState(emptyAuth);

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [departure, setDeparture] = useState('COK');
  const [arrival, setArrival] = useState('DEL');
  const [travelDate, setTravelDate] = useState('');
  const [seats, setSeats] = useState(1);

  const [flights, setFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);

  const [bookings, setBookings] = useState([]);
  const [bookingDetail, setBookingDetail] = useState(null);

  const [liveStatus, setLiveStatus] = useState(null);
  const [liveStatusLoading, setLiveStatusLoading] = useState(false);
  const [liveStatusError, setLiveStatusError] = useState('');

  const [stats, setStats] = useState({});
  const [pendingUsers, setPendingUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [adminFlights, setAdminFlights] = useState([]);

  const [flightForm, setFlightForm] = useState(emptyFlight);
  const [editingFlight, setEditingFlight] = useState(null);

  const headers = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const notify = (text) => {
    setMessage(text);

    window.setTimeout(() => {
      setMessage('');
    }, 3500);
  };

  const request = async (method, endpoint, data = null) => {
    const response = await axios({
      method,
      url: `${API}${endpoint}`,
      data,
      ...headers,
    });

    return response.data;
  };

  const logout = (showMessage = true) => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');

    setToken('');
    setUser(null);
    setPage('home');
    setFlights([]);
    setBookings([]);
    setSelectedFlight(null);
    setBookingDetail(null);
    setLiveStatus(null);
    setLiveStatusError('');

    if (showMessage) {
      notify('You have been logged out.');
    }
  };

  const loadProfile = async (accessToken = token) => {
    try {
      const response = await axios.get(`${API}/accounts/me/`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      setUser(response.data);
      setPage(
        response.data.is_staff ? 'dashboard' : 'home'
      );

      return response.data;
    } catch (error) {
      logout(false);
      return null;
    }
  };

  useEffect(() => {
    if (token) {
      loadProfile(token);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAuth = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      if (authMode === 'register') {
        await axios.post(`${API}/auth/register/`, auth);

        notify(
          'Registration successful. Wait for administrator approval.'
        );

        setAuthMode('login');
        setAuth(emptyAuth);
      } else {
        const response = await axios.post(
          `${API}/auth/login/`,
          {
            username: auth.username,
            password: auth.password,
          }
        );

        const access = response.data.access;
        const refresh = response.data.refresh;

        localStorage.setItem('access', access);

        if (refresh) {
          localStorage.setItem('refresh', refresh);
        }

        setToken(access);

        const profile = await axios.get(
          `${API}/accounts/me/`,
          {
            headers: {
              Authorization: `Bearer ${access}`,
            },
          }
        );

        setUser(profile.data);
        setPage(
          profile.data.is_staff ? 'dashboard' : 'home'
        );
        setAuth(emptyAuth);

        notify('Welcome back.');
      }
    } catch (error) {
      notify(errorText(error));
    } finally {
      setLoading(false);
    }
  };

  // FLIGHT SEARCH

  const searchFlights = async (event) => {
    if (event) event.preventDefault();

    setLoading(true);
    setFlights([]);
    setSelectedFlight(null);

    try {
      const response = await axios.get(
  `${API}/flights/search/`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('access')}`,
    },
    params: {
      departure_airport: departure.trim().toUpperCase(),
      arrival_airport: arrival.trim().toUpperCase(),
      departure_date: travelDate || undefined,
      available_only: true,
    },
  }
);
      setFlights(getList(response.data));
      setPage('search');

      if (!getList(response.data).length) {
        notify('No flights found for the selected route.');
      } else {
        notify(
          `${getList(response.data).length} flight(s) found.`
        );
      }
    } catch (error) {
      notify(errorText(error));
    } finally {
      setLoading(false);
    }
  };

  
const openFlight = async (flight) => {
  setLoading(true);

  try {
    const response = await axios.get(
      `${API}/flights/${flight.id}/`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access')}`,
        },
      }
    );

    setSelectedFlight(response.data);
    setLiveStatus(null);
    setLiveStatusError('');
    setPage('flight-detail');

  } catch (error) {
    console.error('Flight details error:', error.response?.data || error);

    notify(
      error.response?.data?.detail ||
      error.response?.data?.message ||
      'Unable to load flight details. Please try again.'
    );
  } finally {
    setLoading(false);
  }
};


  const createBooking = async () => {
    if (!selectedFlight) return;

    if (!token) {
      setPage('auth');
      notify('Please sign in before booking.');
      return;
    }

    setLoading(true);

    try {
      const response = await request(
        'post',
        '/bookings/',
        {
          flight: selectedFlight.id,
          seats_booked: Number(seats),
        }
      );

      setBookingDetail(response);
      setLiveStatus(null);
      setLiveStatusError('');
      setPage('booking-detail');

      notify(
        'Booking created successfully. Complete payment to confirm.'
      );
    } catch (error) {
      notify(errorText(error));
    } finally {
      setLoading(false);
    }
  };

  // CUSTOMER BOOKINGS

  const loadBookings = async () => {
    try {
      const response = await request(
        'get',
        '/bookings/my/'
      );

      setBookings(getList(response));
      setPage('trips');
    } catch (error) {
      notify(errorText(error));
    }
  };

  const openBooking = async (bookingId) => {
    try {
      const response = await request(
        'get',
        `/bookings/${bookingId}/`
      );

      setBookingDetail(response);
      setLiveStatus(null);
      setLiveStatusError('');
      setPage('booking-detail');
    } catch (error) {
      notify(errorText(error));
    }
  };

  const payBooking = async (bookingId) => {
    setLoading(true);

    try {
      await request(
        'post',
        `/bookings/${bookingId}/pay/`,
        {}
      );

      const updated = await request(
        'get',
        `/bookings/${bookingId}/`
      );

      setBookingDetail(updated);
      await loadBookings();
      setBookingDetail(updated);
      setPage('booking-detail');

      notify(
        'Payment successful. Your booking is confirmed.'
      );
    } catch (error) {
      notify(errorText(error));
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId) => {
    if (
      !window.confirm(
        'Are you sure you want to cancel this booking?'
      )
    ) {
      return;
    }

    setLoading(true);

    try {
      await request(
        'post',
        `/bookings/${bookingId}/cancel/`,
        {}
      );

      const updated = await request(
        'get',
        `/bookings/${bookingId}/`
      );

      setBookingDetail(updated);
      await loadBookings();
      setBookingDetail(updated);
      setPage('booking-detail');

      notify('Booking cancelled successfully.');
    } catch (error) {
      notify(errorText(error));
    } finally {
      setLoading(false);
    }
  };

  // LIVE FLIGHT TRACKING

  const loadLiveStatus = async (flightId) => {
    if (!flightId) {
      setLiveStatusError('Flight information is missing.');
      return;
    }

    setLiveStatusLoading(true);
    setLiveStatusError('');
    setLiveStatus(null);

    try {
      const response = await request(
        'get',
        `/flights/${flightId}/live-status/`
      );

      setLiveStatus(response);
    } catch (error) {
      setLiveStatus(null);
      setLiveStatusError(errorText(error));
    } finally {
      setLiveStatusLoading(false);
    }
  };

  const LiveStatusPanel = ({ onLiveStatusRefresh }) => {
    const fields = [
      [
        'Departure delay',
        liveStatus?.departure_delay != null
          ? `${liveStatus.departure_delay} min`
          : '—',
      ],
      [
        'Arrival delay',
        liveStatus?.arrival_delay != null
          ? `${liveStatus.arrival_delay} min`
          : '—',
      ],
      [
        'Departure terminal',
        liveStatus?.departure_terminal || '—',
      ],
      [
        'Departure gate',
        liveStatus?.departure_gate || '—',
      ],
      [
        'Arrival terminal',
        liveStatus?.arrival_terminal || '—',
      ],
      [
        'Arrival gate',
        liveStatus?.arrival_gate || '—',
      ],
      [
        'Aircraft',
        liveStatus?.aircraft || '—',
      ],
      [
        'Estimated departure',
        dateTimeText(liveStatus?.estimated_departure),
      ],
      [
        'Estimated arrival',
        dateTimeText(liveStatus?.estimated_arrival),
      ],
      [
        'Altitude',
        liveStatus?.altitude != null
          ? `${liveStatus.altitude} m`
          : '—',
      ],
      [
        'Speed',
        liveStatus?.speed != null
          ? `${liveStatus.speed} km/h`
          : '—',
      ],
      [
        'Last updated',
        dateTimeText(liveStatus?.updated_at),
      ],
    ];

    return (
      <section
        className="live-status-section"
        style={{
          marginTop: 24,
          padding: 20,
          border: '1px solid #e4eaf1',
          borderRadius: 14,
          background: '#f8fafc',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span className="eyebrow">
              REAL-TIME INFORMATION
            </span>
            <h3 style={{ margin: '6px 0' }}>
              Live flight tracking
            </h3>
          </div>

          <button
            type="button"
            className="outline-button"
            onClick={onLiveStatusRefresh}
            disabled={liveStatusLoading}
          >
            {liveStatusLoading
              ? 'Refreshing...'
              : liveStatus
                ? 'Refresh status'
                : 'Check live status'}
          </button>
        </div>

        {liveStatusLoading && (
          <p role="status">
            Fetching the latest flight information...
          </p>
        )}

        {liveStatusError && (
          <p
            role="alert"
            style={{
              color: '#b42318',
              marginTop: 12,
            }}
          >
            {liveStatusError}
          </p>
        )}

        {liveStatus && (
          <>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
                margin: '16px 0',
              }}
            >
              <strong style={{ fontSize: 21 }}>
                {liveStatus.flight_number || 'Flight'}
              </strong>

              <Status
                value={
                  liveStatus.flight_status ||
                  'Status unavailable'
                }
              />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(165px, 1fr))',
                gap: 12,
              }}
            >
              {fields.map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    padding: 12,
                    background: '#fff',
                    borderRadius: 9,
                    border: '1px solid #e8edf3',
                    minWidth: 0,
                  }}
                >
                  <small
                    style={{
                      display: 'block',
                      color: '#64748b',
                      marginBottom: 5,
                    }}
                  >
                    {label}
                  </small>

                  <strong
                    style={{
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {value}
                  </strong>
                </div>
              ))}
            </div>

            {(liveStatus.latitude != null ||
              liveStatus.longitude != null) && (
              <p
                style={{
                  marginTop: 12,
                  color: '#475569',
                }}
              >
                Current coordinates:{' '}
                {liveStatus.latitude ?? '—'},{' '}
                {liveStatus.longitude ?? '—'}
              </p>
            )}
          </>
        )}

        {!liveStatus &&
          !liveStatusLoading &&
          !liveStatusError && (
            <p
              style={{
                color: '#64748b',
                marginTop: 12,
              }}
            >
              Select "Check live status" to retrieve current
              flight information.
            </p>
          )}
      </section>
    );
  };

  // ADMIN DASHBOARD

  const loadDashboard = async () => {
    try {
      const response = await request(
        'get',
        '/accounts/admin-dashboard/'
      );

      setStats(response);
      setPage('dashboard');
    } catch (error) {
      notify(errorText(error));
    }
  };

  const loadPendingUsers = async () => {
    try {
      const response = await request(
        'get',
        '/admin/users/pending/'
      );

      setPendingUsers(getList(response));
      setPage('approvals');
    } catch (error) {
      notify(errorText(error));
    }
  };

  const approveUser = async (userId) => {
    try {
      await request(
        'post',
        `/admin/users/${userId}/approve/`
      );

      await loadPendingUsers();

      notify('User approved successfully.');
    } catch (error) {
      notify(errorText(error));
    }
  };

  const rejectUser = async (userId) => {
    if (!window.confirm('Reject this user account?')) {
      return;
    }

    try {
      await request(
        'post',
        `/admin/users/${userId}/reject/`
      );

      await loadPendingUsers();

      notify('User rejected.');
    } catch (error) {
      notify(errorText(error));
    }
  };

  const loadUsers = async () => {
    try {
      const response = await request(
        'get',
        '/admin/users/'
      );

      setAllUsers(getList(response));
      setPage('manage-users');
    } catch (error) {
      notify(errorText(error));
    }
  };

  const changeUserStatus = async (userId, isActive) => {
    try {
      await request(
        'post',
        `/admin/users/${userId}/status/`,
        {
          is_active: isActive,
        }
      );

      await loadUsers();

      notify('User status updated.');
    } catch (error) {
      notify(errorText(error));
    }
  };

  const loadAdminFlights = async () => {
    try {
      const response = await request(
        'get',
        '/admin/flights/'
      );

      setAdminFlights(getList(response));
      setPage('manage-flights');
    } catch (error) {
      notify(errorText(error));
    }
  };

  const saveFlight = async (event) => {
    event.preventDefault();

    setLoading(true);

    try {
      if (editingFlight) {
        await request(
          'put',
          `/admin/flights/${editingFlight.id}/`,
          flightForm
        );

        notify('Flight updated successfully.');
      } else {
        await request(
          'post',
          '/admin/flights/',
          flightForm
        );

        notify('Flight added successfully.');
      }

      setFlightForm(emptyFlight);
      setEditingFlight(null);

      await loadAdminFlights();
    } catch (error) {
      notify(errorText(error));
    } finally {
      setLoading(false);
    }
  };

  const editFlight = (flight) => {
    setEditingFlight(flight);

    setFlightForm({
      ...emptyFlight,
      ...flight,
      departure_time: flight.departure_time
        ? flight.departure_time.slice(0, 16)
        : '',
      arrival_time: flight.arrival_time
        ? flight.arrival_time.slice(0, 16)
        : '',
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const deleteFlight = async (flightId) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this flight?'
      )
    ) {
      return;
    }

    try {
      await request(
        'delete',
        `/admin/flights/${flightId}/`
      );

      await loadAdminFlights();

      notify('Flight deleted successfully.');
    } catch (error) {
      notify(errorText(error));
    }
  };

  const changeFlightStatus = async (
    flightId,
    newStatus
  ) => {
    try {
      await request(
        'put',
        `/admin/flights/${flightId}/status/`,
        {
          status: newStatus,
        }
      );

      await loadAdminFlights();

      notify('Flight status updated.');
    } catch (error) {
      notify(errorText(error));
    }
  };

  // NAVIGATION

  const Header = () => (
    <header className="navbar">
      <button
        type="button"
        className="brand"
        onClick={() =>
          setPage(user?.is_staff ? 'dashboard' : 'home')
        }
      >
        <span className="brand-icon">✈</span>
        <span>AirBooking</span>
      </button>

      
<nav>
  {!user ? (
    <>
      <button type="button" onClick={() => setPage('home')}>
        Home
      </button>
      <button type="button" onClick={() => setPage('auth')}>
        Sign in
      </button>
    </>
  ) : user.is_staff ? (
    <>
      <button type="button" onClick={loadDashboard}>
        Dashboard
      </button>
      <button type="button" onClick={loadPendingUsers}>
        Approvals
      </button>
      <button type="button" onClick={loadUsers}>
        Users
      </button>
      <button type="button" onClick={loadAdminFlights}>
        Manage Flights
      </button>
    </>
  ) : (
    <>
      <button type="button" onClick={() => setPage('home')}>
        Home
      </button>
      <button type="button" onClick={() => setPage('search')}>
        Flights
      </button>
      <button type="button" onClick={loadBookings}>
        My Trips
      </button>
    </>
  )}
</nav>


      <div className="navbar-actions">
        {user ? (
          <>
            <span className="welcome-user">
              Hello, {user.first_name || user.username}
            </span>

            <button
              type="button"
              className="outline-button"
              onClick={() => logout()}
            >
              Sign out
            </button>
          </>
        ) : (
          <button
            type="button"
            className="primary-button"
            onClick={() => setPage('auth')}
          >
            Get started
          </button>
        )}
      </div>
    </header>
  );

  // FLIGHT CARD

  const FlightCard = ({ flight }) => (
    <article className="flight-card">
      <div className="flight-card-top">
        <div>
          <strong>{flight.airline}</strong>
          <small>{flight.flight_number}</small>
        </div>

        <Status value={flight.status} />
      </div>

      <div className="flight-route">
        <div>
          <strong>{flight.departure_airport}</strong>
          <span>{flight.departure_city}</span>
          <small>
            {dateTimeText(flight.departure_time)}
          </small>
        </div>

        <div className="route-line">
          <span>✈</span>
          <i />
        </div>

        <div>
          <strong>{flight.arrival_airport}</strong>
          <span>{flight.arrival_city}</span>
          <small>
            {dateTimeText(flight.arrival_time)}
          </small>
        </div>
      </div>

      <div className="flight-card-bottom">
        <div>
          <strong>{money(flight.price)}</strong>
          <small>
            {flight.available_seats} seats available
          </small>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={() => openFlight(flight)}
        >
          View flight
        </button>
      </div>
    </article>
  );

  // HOME

  const Home = () => (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            DISCOVER YOUR NEXT DESTINATION
          </span>

          <h1>Travel beyond boundaries.</h1>

          <p>
            Find the right flight, book with confidence,
            and make every journey memorable.
          </p>

          <form
            className="search-form"
            onSubmit={searchFlights}
          >
            <label>
              Departure airport
              <input
                value={departure}
                onChange={(e) => setDeparture(e.target.value)}
                placeholder="e.g. COK"
                required
              />
            </label>

            <label>
              Arrival airport
              <input
                value={arrival}
                onChange={(e) => setArrival(e.target.value)}
                placeholder="e.g. DEL"
                required
              />
            </label>

            <label>
              Travel date
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
              />
            </label>

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading ? 'Searching...' : 'Search flights'}
            </button>
          </form>
        </div>
      </section>

      <section className="destination-section">
        <div className="section-title">
          <div>
            <span className="eyebrow">
              INSPIRATION FOR YOUR NEXT TRIP
            </span>

            <h2>Popular destinations</h2>
          </div>
        </div>

        <div className="destination-grid">
          {destinations.map((destination) => (
            <button
              type="button"
              className="destination-card"
              key={destination.code}
              onClick={() => {
                setArrival(destination.code);

                window.scrollTo({
                  top: 0,
                  behavior: 'smooth',
                });
              }}
            >
              <img
                src={destination.image}
                alt={destination.city}
              />

              <span className="destination-overlay">
                <strong>{destination.city}</strong>
                <small>{destination.country}</small>
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  );

  // SEARCH RESULTS

  const SearchResults = () => (
    <section className="content-section">
      <div className="section-title">
        <div>
          <span className="eyebrow">AVAILABLE FLIGHTS</span>
          <h2>Choose your flight</h2>
        </div>

        <button
          type="button"
          className="outline-button"
          onClick={() => setPage('home')}
        >
          New search
        </button>
      </div>

      {flights.length ? (
        <div className="flight-list">
          {flights.map((flight) => (
            <FlightCard
              key={flight.id}
              flight={flight}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>No flights found</h3>
          <p>Try changing your search details.</p>

          <button
            type="button"
            className="primary-button"
            onClick={() => setPage('home')}
          >
            Search again
          </button>
        </div>
      )}
    </section>
  );

  // MY BOOKINGS

  const Trips = () => (
    <section className="content-section">
      <div className="section-title">
        <div>
          <span className="eyebrow">YOUR JOURNEYS</span>
          <h2>My bookings</h2>
        </div>
      </div>

      {bookings.length ? (
        <div className="booking-list">
          {bookings.map((booking) => (
            <article
              className="booking-card"
              key={booking.id}
            >
              <div>
                <span className="eyebrow">
                  BOOKING REFERENCE
                </span>

                <h3>
                  {booking.booking_reference ||
                    `Booking #${booking.id}`}
                </h3>

                <p>
                  {booking.flight_number ||
                    booking.flight?.flight_number ||
                    'Flight booking'}
                </p>
              </div>

              <div>
                <strong>
                  {money(
                    booking.total_price ??
                    booking.total_amount
                  )}
                </strong>

                <Status value={booking.status} />
              </div>

              <button
                type="button"
                className="outline-button"
                onClick={() => openBooking(booking.id)}
              >
                View details
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>No bookings yet</h3>

          <p>
            Your bookings will appear here after you
            reserve a flight.
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={() => setPage('home')}
          >
            Find flights
          </button>
        </div>
      )}
    </section>
  );

  // FLIGHT DETAILS

  const FlightDetail = () => (
    <section className="content-section">
      {selectedFlight && (
        <>
          <button
            type="button"
            className="back-button"
            onClick={() => setPage('search')}
          >
            ← Back to flights
          </button>

          <div className="detail-card">
            <div className="section-title">
              <div>
                <span className="eyebrow">
                  {selectedFlight.airline}
                </span>

                <h2>{selectedFlight.flight_number}</h2>
              </div>

              <Status value={selectedFlight.status} />
            </div>

            <div className="flight-route detail-route">
              <div>
                <strong>
                  {selectedFlight.departure_airport}
                </strong>

                <span>
                  {selectedFlight.departure_city}
                </span>

                <small>
                  {dateTimeText(
                    selectedFlight.departure_time
                  )}
                </small>
              </div>

              <div className="route-line">
                <span>✈</span>
              </div>

              <div>
                <strong>
                  {selectedFlight.arrival_airport}
                </strong>

                <span>
                  {selectedFlight.arrival_city}
                </span>

                <small>
                  {dateTimeText(
                    selectedFlight.arrival_time
                  )}
                </small>
              </div>
            </div>

            <div className="detail-booking">
              <div>
                <span>Ticket price</span>
                <strong>
                  {money(selectedFlight.price)}
                </strong>
              </div>

              <div>
                <span>Available seats</span>
                <strong>
                  {selectedFlight.available_seats}
                </strong>
              </div>

              <label>
                Number of seats

                <input
                  type="number"
                  min="1"
                  max={selectedFlight.available_seats}
                  value={seats}
                  onChange={(e) =>
                    setSeats(e.target.value)
                  }
                />
              </label>

              <div>
                <span>Total</span>

                <strong>
                  {money(
                    Number(selectedFlight.price) *
                    Number(seats)
                  )}
                </strong>
              </div>
            </div>

            <button
              type="button"
              className="primary-button"
              onClick={createBooking}
              disabled={
                loading ||
                Number(seats) < 1 ||
                Number(seats) >
                  Number(selectedFlight.available_seats)
              }
            >
              {loading
                ? 'Please wait...'
                : 'Book this flight'}
            </button>

            <LiveStatusPanel
              onLiveStatusRefresh={() =>
                loadLiveStatus(selectedFlight.id)
              }
            />
          </div>
        </>
      )}
    </section>
  );

  // BOOKING DETAILS

  const BookingDetail = () => (
    <section className="content-section">
      {bookingDetail && (
        <>
          <button
            type="button"
            className="back-button"
            onClick={loadBookings}
          >
            ← Back to my bookings
          </button>

          <div className="detail-card">
            <span className="eyebrow">
              BOOKING DETAILS
            </span>

            <h2>
              {bookingDetail.booking_reference ||
                `Booking #${bookingDetail.id}`}
            </h2>

            <div className="booking-detail-grid">
              <div>
                <span>Booking status</span>
                <Status value={bookingDetail.status} />
              </div>

              <div>
                <span>Payment status</span>
                <Status
                  value={bookingDetail.payment_status}
                />
              </div>

              <div>
                <span>Seats booked</span>
                <strong>
                  {bookingDetail.seats_booked}
                </strong>
              </div>

              <div>
                <span>Total amount</span>
                <strong>
                  {money(
                    bookingDetail.total_price ??
                    bookingDetail.total_amount
                  )}
                </strong>
              </div>
            </div>

            <div className="action-row">
              {bookingDetail.status !== 'confirmed' &&
                bookingDetail.status !== 'cancelled' && (
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() =>
                      payBooking(bookingDetail.id)
                    }
                    disabled={loading}
                  >
                    {loading
                      ? 'Processing...'
                      : 'Pay now'}
                  </button>
                )}

              {bookingDetail.status !== 'cancelled' &&
                bookingDetail.status !== 'completed' && (
                  <button
                    type="button"
                    className="reject-button"
                    onClick={() =>
                      cancelBooking(bookingDetail.id)
                    }
                    disabled={loading}
                  >
                    Cancel booking
                  </button>
                )}
            </div>

            {bookingDetail.flight && (
              <LiveStatusPanel
                onLiveStatusRefresh={() => {
                  const flightId =
                    typeof bookingDetail.flight === 'object'
                      ? bookingDetail.flight.id
                      : bookingDetail.flight;

                  loadLiveStatus(flightId);
                }}
              />
            )}
          </div>
        </>
      )}
    </section>
  );

  // ADMIN DASHBOARD

  const Dashboard = () => (
    <section className="content-section">
      <div className="section-title">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h2>Dashboard overview</h2>
        </div>

        <button
          type="button"
          className="outline-button"
          onClick={loadDashboard}
        >
          Refresh
        </button>
      </div>

      <div className="stats-grid">
        {[
          ['Total users', stats.total_users],
          ['Pending users', stats.pending_users],
          ['Approved users', stats.approved_users],
          ['Rejected users', stats.rejected_users],
          ['Total flights', stats.total_flights],
          ['Total bookings', stats.total_bookings],
          ['Confirmed bookings', stats.confirmed_bookings],
          ['Total revenue', money(stats.total_revenue)],
        ].map(([label, value]) => (
          <article className="stat-card" key={label}>
            <span>{label}</span>
            <strong>{value ?? 0}</strong>
          </article>
        ))}
      </div>

      <div className="admin-shortcuts">
        <button
          type="button"
          className="primary-button"
          onClick={loadPendingUsers}
        >
          Pending approvals
        </button>

        <button
          type="button"
          className="outline-button"
          onClick={loadUsers}
        >
          Manage users
        </button>

        <button
          type="button"
          className="outline-button"
          onClick={loadAdminFlights}
        >
          Manage flights
        </button>
      </div>
    </section>
  );

  // PENDING APPROVALS

  const Approvals = () => (
    <section className="content-section">
      <div className="section-title">
        <div>
          <span className="eyebrow">USER MANAGEMENT</span>
          <h2>Pending approvals</h2>
        </div>

        <button
          type="button"
          className="outline-button"
          onClick={loadPendingUsers}
        >
          Refresh
        </button>
      </div>

      {pendingUsers.length ? (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {pendingUsers.map((pendingUser) => (
                <tr key={pendingUser.id}>
                  <td>{pendingUser.username}</td>

                  <td>
                    {pendingUser.first_name}{' '}
                    {pendingUser.last_name}
                  </td>

                  <td>{pendingUser.email}</td>
                  <td>{pendingUser.phone}</td>

                  <td>
                    {dateText(pendingUser.date_joined)}
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="approve-button"
                        onClick={() =>
                          approveUser(pendingUser.id)
                        }
                      >
                        Approve
                      </button>

                      <button
                        type="button"
                        className="reject-button"
                        onClick={() =>
                          rejectUser(pendingUser.id)
                        }
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <h3>No pending approvals</h3>
          <p>All registration requests have been reviewed.</p>
        </div>
      )}
    </section>
  );

  // MANAGE USERS

  const ManageUsers = () => {
    const filteredUsers = allUsers.filter((item) => {
      const search = userSearch.toLowerCase();

      return (
        item.username?.toLowerCase().includes(search) ||
        item.email?.toLowerCase().includes(search) ||
        item.first_name?.toLowerCase().includes(search) ||
        item.last_name?.toLowerCase().includes(search)
      );
    });

    return (
      <section className="content-section">
        <div className="section-title">
          <div>
            <span className="eyebrow">ADMINISTRATION</span>
            <h2>Manage users</h2>
          </div>

          <button
            type="button"
            className="outline-button"
            onClick={loadUsers}
          >
            Refresh
          </button>
        </div>

        <input
          className="user-search"
          placeholder="Search users by name, username or email"
          value={userSearch}
          onChange={(e) => setUserSearch(e.target.value)}
        />

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Approval</th>
                <th>Account</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((item) => (
                <tr key={item.id}>
                  <td>{item.username}</td>
                  <td>{item.email}</td>

                  <td>
                    <Status value={item.approval_status} />
                  </td>

                  <td>
                    {item.is_active
                      ? 'Active'
                      : 'Inactive'}
                  </td>

                  <td>
                    <button
                      type="button"
                      className="outline-button"
                      disabled={item.is_superuser}
                      onClick={() =>
                        changeUserStatus(
                          item.id,
                          !item.is_active
                        )
                      }
                    >
                      {item.is_active
                        ? 'Deactivate'
                        : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!filteredUsers.length && (
          <div className="empty-state">
            <p>No matching users found.</p>
          </div>
        )}
      </section>
    );
  };

  // MANAGE FLIGHTS

  const ManageFlights = () => (
    <section className="content-section">
      <div className="section-title">
        <div>
          <span className="eyebrow">FLIGHT OPERATIONS</span>
          <h2>Manage flights</h2>
        </div>

        <button
          type="button"
          className="outline-button"
          onClick={loadAdminFlights}
        >
          Refresh
        </button>
      </div>

      <form
        className="admin-flight-form"
        onSubmit={saveFlight}
      >
        <h3>
          {editingFlight
            ? 'Edit flight'
            : 'Add new flight'}
        </h3>

        <div className="form-grid">
          {[
            ['flight_number', 'Flight number'],
            ['airline', 'Airline'],
            ['departure_airport', 'Departure airport'],
            ['arrival_airport', 'Arrival airport'],
            ['departure_city', 'Departure city'],
            ['arrival_city', 'Arrival city'],
            ['departure_time', 'Departure time'],
            ['arrival_time', 'Arrival time'],
            ['price', 'Ticket price'],
            ['total_seats', 'Total seats'],
            ['available_seats', 'Available seats'],
          ].map(([field, label]) => (
            <label key={field}>
              {label}

              <input
                type={
                  field.includes('_time')
                    ? 'datetime-local'
                    : [
                        'price',
                        'total_seats',
                        'available_seats',
                      ].includes(field)
                      ? 'number'
                      : 'text'
                }
                value={flightForm[field] ?? ''}
                onChange={(e) =>
                  setFlightForm((previous) => ({
                    ...previous,
                    [field]: e.target.value,
                  }))
                }
                required
              />
            </label>
          ))}

          <label>
            Flight status

            <select
              value={flightForm.status}
              onChange={(e) =>
                setFlightForm((previous) => ({
                  ...previous,
                  status: e.target.value,
                }))
              }
            >
              {[
                'scheduled',
                'boarding',
                'departed',
                'in_air',
                'landed',
                'delayed',
                'cancelled',
              ].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="action-row">
          <button
            type="submit"
            className="primary-button"
            disabled={loading}
          >
            {editingFlight
              ? 'Update flight'
              : 'Add flight'}
          </button>

          {editingFlight && (
            <button
              type="button"
              className="outline-button"
              onClick={() => {
                setEditingFlight(null);
                setFlightForm(emptyFlight);
              }}
            >
              Cancel editing
            </button>
          )}
        </div>
      </form>

      <h3 className="admin-list-heading">
        Existing flights
      </h3>

      {adminFlights.length ? (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Flight</th>
                <th>Route</th>
                <th>Departure</th>
                <th>Price</th>
                <th>Seats</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {adminFlights.map((flight) => (
                <tr key={flight.id}>
                  <td>
                    <strong>{flight.flight_number}</strong>
                    <small>{flight.airline}</small>
                  </td>

                  <td>
                    {flight.departure_airport}
                    {' → '}
                    {flight.arrival_airport}
                  </td>

                  <td>
                    {dateTimeText(flight.departure_time)}
                  </td>

                  <td>{money(flight.price)}</td>

                  <td>{flight.available_seats}</td>

                  <td>
                    <select
                      value={flight.status}
                      onChange={(e) =>
                        changeFlightStatus(
                          flight.id,
                          e.target.value
                        )
                      }
                    >
                      {[
                        'scheduled',
                        'boarding',
                        'departed',
                        'in_air',
                        'landed',
                        'delayed',
                        'cancelled',
                      ].map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="outline-button"
                        onClick={() => editFlight(flight)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="reject-button"
                        onClick={() =>
                          deleteFlight(flight.id)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <p>No flights available.</p>
        </div>
      )}
    </section>
  );

  // PAGE EFFECTS

  useEffect(() => {
    if (!token || !user) return;

    if (page === 'dashboard') loadDashboard();
    if (page === 'approvals') loadPendingUsers();
    if (page === 'manage-users') loadUsers();
    if (page === 'manage-flights') loadAdminFlights();
    if (page === 'trips') loadBookings();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, token, user]);

  // MAIN RENDER

  return (
    <div className="app">
      <Header />

      {message && (
        <div className="toast-message" role="status">
          {message}
        </div>
      )}

      <main>
        {page === 'auth' && (
          <AuthScreen
            auth={auth}
            setAuth={setAuth}
            authMode={authMode}
            setAuthMode={setAuthMode}
            loading={loading}
            handleAuth={handleAuth}
          />
        )}

        {page === 'home' && Home()}

        {page === 'search' && SearchResults()}

        {page === 'flight-detail' && FlightDetail()}

        {page === 'trips' && Trips()}

        {page === 'booking-detail' && BookingDetail()}

        {page === 'dashboard' && Dashboard()}

        {page === 'approvals' && Approvals()}

        {page === 'manage-users' && ManageUsers()}

        {page === 'manage-flights' && ManageFlights()}
      </main>

      <footer className="footer">
        <div>
          <strong>AirBooking</strong>
          <p>Your journey, made simpler.</p>
        </div>

        <p>
          © {new Date().getFullYear()} AirBooking. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default App;