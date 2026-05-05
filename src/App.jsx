import React, { useState } from 'react';
import { Train, Search, AlertCircle, TrainFront, Users, Calendar, MapPin } from 'lucide-react';
import { fetchPnrStatus } from './services/api';

function App() {
  const [pnr, setPnr] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!pnr) return;

    if (pnr.length !== 10) {
      setError("Please enter a valid 10-digit PNR number.");
      return;
    }

    setLoading(true);
    setError('');
    setData(null);

    try {
      const result = await fetchPnrStatus(pnr);
      setData(result);
    } catch (err) {
      setError(err.message || "Failed to fetch PNR status");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    if (status.includes('CNF')) return 'badge cnf';
    if (status.includes('WL')) return 'badge wl';
    if (status.includes('RAC')) return 'badge rac';
    return 'badge';
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-title">
          <Train size={32} />
          <span>RailCheck</span>
        </div>
      </header>

      <main className="main-content">
        <div className="search-container">
          <h1 className="search-title">Check PNR Status</h1>
          <form className="search-form" onSubmit={handleSearch}>
            <input
              type="text"
              className="pnr-input"
              placeholder="Enter 10-digit PNR Number"
              value={pnr}
              onChange={(e) => setPnr(e.target.value.replace(/\D/g, '').slice(0, 10))}
              required
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Search size={20} />
              {loading ? 'Checking...' : 'Check Status'}
            </button>
          </form>

          {error && (
            <div className="error-message">
              <AlertCircle size={20} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} />
              {error}
            </div>
          )}
        </div>

        {loading && (
          <div className="loader-container">
            <div className="spinner"></div>
            <p>Fetching latest status from the server...</p>
          </div>
        )}

        {data && !loading && (
          <div className="result-container">
            <div className="card">
              <div className="card-header">
                <TrainFront size={24} color="var(--primary)" />
                Train Details
              </div>
              <div className="train-info-grid">
                <div className="info-item">
                  <span className="info-label">Train Name & No</span>
                  <span className="info-value">{data.trainName} ({data.trainNo})</span>
                </div>
                <div className="info-item">
                  <span className="info-label"><Calendar size={14} style={{display:'inline'}}/> Boarding Date</span>
                  <span className="info-value">{data.boardingDate}</span>
                </div>
                <div className="info-item">
                  <span className="info-label"><MapPin size={14} style={{display:'inline'}}/> From ➔ To</span>
                  <span className="info-value">{data.boardingPoint} ➔ {data.reservationUpto}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Class</span>
                  <span className="info-value">{data.class}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Charting Status</span>
                  <span className="info-value">{data.chartStatus}</span>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <Users size={24} color="var(--primary)" />
                Passenger Details
              </div>
              <ul className="passenger-list">
                {data.passengers.map((passenger) => (
                  <li key={passenger.no} className="passenger-item">
                    <span>Passenger {passenger.no}</span>
                    <div className="passenger-details">
                      <span className="passenger-booking">
                        Booking: {passenger.bookingStatus}
                      </span>
                      <span className={getStatusBadgeClass(passenger.currentStatus)}>
                        Current: {passenger.currentStatus}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </main>

      <footer style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 'auto' }}>
        Developed by Bitu
      </footer>
    </div>
  );
}

export default App;
