import React, { useState, useEffect } from 'react';
import axios from 'axios';

const VolunteerDashboard = ({ user }) => {
  const [requests, setRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDonationForm, setShowDonationForm] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [donationForm, setDonationForm] = useState({
    donationType: 'Money',
    status: 'Pending'
  });

  useEffect(() => {
    fetchData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchData = async () => {
    try {
      const [requestsResponse, donationsResponse] = await Promise.all([
        axios.get('http://localhost/careconnect-backend/api/requests.php'),
        axios.get('http://localhost/careconnect-backend/api/donations.php')
      ]);

      if (requestsResponse.data.success) {
        setRequests(requestsResponse.data.data);
      }

      if (donationsResponse.data.success) {
        // Filter donations made by this volunteer
        const myDonations = donationsResponse.data.data.filter(
          donation => donation.donorId === user.userId
        );
        setDonations(myDonations);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDonationSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost/careconnect-backend/api/donations.php', {
        ...donationForm,
        requestId: selectedRequest.requestId,
        donorId: user.userId
      });

      if (response.data.success) {
        setDonationForm({
          donationType: 'Money',
          status: 'Pending'
        });
        setShowDonationForm(false);
        setSelectedRequest(null);
        fetchData(); // Refresh data
        alert('Donation submitted successfully!');
      }
    } catch (error) {
      alert('Error submitting donation: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  const openDonationForm = (request) => {
    setSelectedRequest(request);
    setShowDonationForm(true);
  };

  const getUrgencyClass = (urgency) => {
    return `urgency-${urgency.toLowerCase()}`;
  };

  const getStatusClass = (status) => {
    return `status-${status.toLowerCase()}`;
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
          <h1 className="mb-4">
            <i className="fas fa-hands-helping text-primary me-2"></i>
            Volunteer Dashboard
          </h1>
          <p className="text-muted">Welcome back, {user.name}!</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4>{requests.length}</h4>
                  <p className="mb-0">Available Requests</p>
                </div>
                <i className="fas fa-hands-helping fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card bg-success text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4>{donations.length}</h4>
                  <p className="mb-0">My Donations</p>
                </div>
                <i className="fas fa-gift fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card bg-warning text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4>{donations.filter(d => d.status === 'Completed').length}</h4>
                  <p className="mb-0">Completed</p>
                </div>
                <i className="fas fa-check-circle fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Available Requests */}
      <div className="row mb-4">
        <div className="col-12">
          <h3>Available Requests</h3>
          {requests.length === 0 ? (
            <div className="text-center py-4">
              <i className="fas fa-inbox fa-2x text-muted mb-3"></i>
              <p className="text-muted">No requests available at the moment.</p>
            </div>
          ) : (
            <div className="row">
              {requests.map((request) => (
                <div key={request.requestId} className="col-md-6 col-lg-4 mb-3">
                  <div className={`card h-100 ${getUrgencyClass(request.urgencyLevel)}`}>
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <span className="badge bg-secondary">{request.category}</span>
                        <span className={`badge ${getUrgencyClass(request.urgencyLevel)}`}>
                          {request.urgencyLevel}
                        </span>
                      </div>
                      <h5 className="card-title">{request.title}</h5>
                      <p className="card-text">
                        {request.description.length > 100 
                          ? `${request.description.substring(0, 100)}...` 
                          : request.description}
                      </p>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <small className="text-muted">
                          <i className="fas fa-building me-1"></i>
                          {request.orgName}
                        </small>
                        <small className="text-muted">
                          <i className="fas fa-map-marker-alt me-1"></i>
                          {request.orgLocation}
                        </small>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          Quantity: {request.quantity}
                        </small>
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => openDonationForm(request)}
                        >
                          <i className="fas fa-gift me-1"></i>
                          Donate
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Donation Form Modal */}
      {showDonationForm && selectedRequest && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Make a Donation</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowDonationForm(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <h6>Request Details:</h6>
                  <p><strong>{selectedRequest.title}</strong></p>
                  <p className="text-muted small">{selectedRequest.description}</p>
                  <p className="small">
                    <span className="badge bg-secondary me-2">{selectedRequest.category}</span>
                    <span className="badge bg-info">Quantity: {selectedRequest.quantity}</span>
                  </p>
                </div>
                
                <form onSubmit={handleDonationSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Donation Type</label>
                    <select 
                      className="form-select"
                      value={donationForm.donationType}
                      onChange={(e) => setDonationForm({...donationForm, donationType: e.target.value})}
                      required
                    >
                      <option value="Money">Money</option>
                      <option value="Item">Item</option>
                    </select>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">Status</label>
                    <select 
                      className="form-select"
                      value={donationForm.status}
                      onChange={(e) => setDonationForm({...donationForm, status: e.target.value})}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  
                  <div className="d-flex justify-content-end">
                    <button 
                      type="button" 
                      className="btn btn-secondary me-2"
                      onClick={() => setShowDonationForm(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      <i className="fas fa-gift me-2"></i>
                      Submit Donation
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* My Donations */}
      <div className="row">
        <div className="col-12">
          <h3>My Donations</h3>
          {donations.length === 0 ? (
            <div className="text-center py-4">
              <i className="fas fa-gift fa-2x text-muted mb-3"></i>
              <p className="text-muted">No donations made yet.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.map((donation) => (
                    <tr key={donation.donationId}>
                      <td>{donation.requestTitle}</td>
                      <td>
                        <span className="badge bg-secondary">{donation.category}</span>
                      </td>
                      <td>{donation.donationType}</td>
                      <td>
                        <span className={`badge ${getStatusClass(donation.status)}`}>
                          {donation.status}
                        </span>
                      </td>
                      <td>{new Date(donation.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VolunteerDashboard;
