import React, { useState, useEffect } from 'react';
import axios from 'axios';

const EventsPage = ({ user }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEventForm, setShowEventForm] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    date: ''
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.get('http://localhost/careconnect-backend/api/events.php');
      if (response.data.success) {
        setEvents(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEventSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to create events');
      return;
    }

    try {
      const response = await axios.post('http://localhost/careconnect-backend/api/events.php', {
        ...eventForm,
        creatorId: user.userId
      });

      if (response.data.success) {
        setEventForm({
          title: '',
          description: '',
          date: ''
        });
        setShowEventForm(false);
        fetchEvents(); // Refresh events
        alert('Event created successfully!');
      }
    } catch (error) {
      alert('Error creating event: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isUpcoming = (dateString) => {
    return new Date(dateString) >= new Date();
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
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1>
              <i className="fas fa-calendar-alt text-primary me-2"></i>
              Events
            </h1>
            {user && (
              <button 
                className="btn btn-primary"
                onClick={() => setShowEventForm(!showEventForm)}
              >
                <i className="fas fa-plus me-2"></i>
                {showEventForm ? 'Cancel' : 'Create Event'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Create Event Form */}
      {showEventForm && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Create New Event</h5>
                <form onSubmit={handleEventSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Event Title</label>
                    <input 
                      type="text" 
                      className="form-control"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({...eventForm, title: e.target.value})}
                      required
                      placeholder="Enter event title"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea 
                      className="form-control"
                      rows="4"
                      value={eventForm.description}
                      onChange={(e) => setEventForm({...eventForm, description: e.target.value})}
                      required
                      placeholder="Describe the event details, location, and what volunteers can expect"
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Event Date</label>
                    <input 
                      type="date" 
                      className="form-control"
                      value={eventForm.date}
                      onChange={(e) => setEventForm({...eventForm, date: e.target.value})}
                      required
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <button type="submit" className="btn btn-success">
                    <i className="fas fa-save me-2"></i>
                    Create Event
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Events List */}
      <div className="row">
        <div className="col-12">
          {events.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-calendar-times fa-3x text-muted mb-3"></i>
              <h4 className="text-muted">No Events Found</h4>
              <p className="text-muted">
                {user ? 'Be the first to create an event!' : 'Login to create events and help organize community activities.'}
              </p>
            </div>
          ) : (
            <div className="row">
              {events.map((event) => (
                <div key={event.eventId} className="col-md-6 col-lg-4 mb-4">
                  <div className={`card h-100 ${isUpcoming(event.date) ? 'border-primary' : 'border-secondary'}`}>
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <h5 className="card-title">{event.title}</h5>
                        {isUpcoming(event.date) ? (
                          <span className="badge bg-success">Upcoming</span>
                        ) : (
                          <span className="badge bg-secondary">Past</span>
                        )}
                      </div>
                      
                      <p className="card-text text-muted">
                        {event.description.length > 120 
                          ? `${event.description.substring(0, 120)}...` 
                          : event.description}
                      </p>
                      
                      <div className="mb-3">
                        <small className="text-primary">
                          <i className="fas fa-calendar me-1"></i>
                          {formatDate(event.date)}
                        </small>
                      </div>
                      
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
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          Created: {new Date(event.createdAt).toLocaleDateString()}
                        </small>
                        {isUpcoming(event.date) && (
                          <button className="btn btn-outline-primary btn-sm">
                            <i className="fas fa-info-circle me-1"></i>
                            View Details
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Call to Action for Non-logged Users */}
      {!user && (
        <div className="row mt-5">
          <div className="col-12">
            <div className="card bg-light">
              <div className="card-body text-center">
                <h4 className="card-title">
                  <i className="fas fa-users text-primary me-2"></i>
                  Join the Community
                </h4>
                <p className="card-text">
                  Want to create events and make a difference in your community? 
                  Sign up as a volunteer or NGO to start organizing events and connecting with others.
                </p>
                <div className="mt-3">
                  <a href="/signup" className="btn btn-primary me-2">
                    <i className="fas fa-user-plus me-2"></i>
                    Sign Up
                  </a>
                  <a href="/login" className="btn btn-outline-primary">
                    <i className="fas fa-sign-in-alt me-2"></i>
                    Login
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsPage;
