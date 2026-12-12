import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const HomePage = ({ user }) => {
  const [requests, setRequests] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [requestsResponse, eventsResponse] = await Promise.all([
        axios.get('http://localhost/careconnect-backend/api/requests.php'),
        axios.get('http://localhost/careconnect-backend/api/events.php')
      ]);

      if (requestsResponse.data.success) {
        setRequests(requestsResponse.data.data.slice(0, 6)); // Show latest 6 requests
      }
      if (eventsResponse.data.success) {
        setEvents(eventsResponse.data.data.slice(0, 6)); // Show latest 6 events
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyClass = (urgency) => {
    return `urgency-${urgency.toLowerCase()}`;
  };

  const getUrgencyIcon = (urgency) => {
    switch (urgency) {
      case 'High': return 'fas fa-exclamation-triangle text-danger';
      case 'Medium': return 'fas fa-exclamation-circle text-warning';
      case 'Low': return 'fas fa-info-circle text-success';
      default: return 'fas fa-info-circle';
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {/* Hero Section */}
      <div className="jumbotron bg-primary text-white rounded p-5 mb-5">
        <div className="container">
          <h1 className="display-4">
            <i className="fas fa-heart me-3"></i>
            Welcome to CareConnect
          </h1>
          <p className="lead">
            Connecting NGOs with volunteers to make a difference in the community. 
            Post requests, make donations, and join events to help those in need.
          </p>
          {!user && (
            <div className="mt-4">
              <Link className="btn btn-light btn-lg me-3" to="/signup">
                <i className="fas fa-user-plus me-2"></i>
                Get Started
              </Link>
              <Link className="btn btn-outline-light btn-lg" to="/login">
                <i className="fas fa-sign-in-alt me-2"></i>
                Login
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent Requests Section */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>
              <i className="fas fa-hands-helping text-primary me-2"></i>
              Recent Requests
            </h2>
            <Link to="/events" className="btn btn-outline-primary">
              View All Requests
            </Link>
          </div>
          
          {requests.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
              <p className="text-muted">No requests available at the moment.</p>
            </div>
          ) : (
            <div className="row">
              {requests.map((request) => (
                <div key={request.requestId} className="col-md-6 col-lg-4 mb-4">
                  <div className={`card h-100 ${getUrgencyClass(request.urgencyLevel)}`}>
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <span className="badge bg-secondary">{request.category}</span>
                        <i className={getUrgencyIcon(request.urgencyLevel)}></i>
                      </div>
                      <h5 className="card-title">{request.title}</h5>
                      <p className="card-text text-muted small">
                        {request.description.length > 100 
                          ? `${request.description.substring(0, 100)}...` 
                          : request.description}
                      </p>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          <i className="fas fa-building me-1"></i>
                          {request.orgName}
                        </small>
                        <small className="text-muted">
                          <i className="fas fa-map-marker-alt me-1"></i>
                          {request.orgLocation}
                        </small>
                      </div>
                    </div>
                    <div className="card-footer bg-transparent">
                      <small className="text-muted">
                        Quantity: {request.quantity} | 
                        <span className={`ms-1 ${getUrgencyClass(request.urgencyLevel)}`}>
                          {request.urgencyLevel} Priority
                        </span>
                      </small>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Events Section */}
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>
              <i className="fas fa-calendar-alt text-primary me-2"></i>
              Upcoming Events
            </h2>
            <Link to="/events" className="btn btn-outline-primary">
              View All Events
            </Link>
          </div>
          
          {events.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-calendar-times fa-3x text-muted mb-3"></i>
              <p className="text-muted">No events scheduled at the moment.</p>
            </div>
          ) : (
            <div className="row">
              {events.map((event) => (
                <div key={event.eventId} className="col-md-6 col-lg-4 mb-4">
                  <div className="card h-100">
                    <div className="card-body">
                      <h5 className="card-title">{event.title}</h5>
                      <p className="card-text text-muted small">
                        {event.description.length > 100 
                          ? `${event.description.substring(0, 100)}...` 
                          : event.description}
                      </p>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          <i className="fas fa-user me-1"></i>
                          {event.creatorName}
                        </small>
                        <small className="text-muted">
                          <i className="fas fa-map-marker-alt me-1"></i>
                          {event.creatorLocation}
                        </small>
                      </div>
                    </div>
                    <div className="card-footer bg-transparent">
                      <small className="text-primary">
                        <i className="fas fa-calendar me-1"></i>
                        {new Date(event.date).toLocaleDateString()}
                      </small>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
