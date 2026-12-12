import React, { useState, useEffect } from 'react';
import axios from 'axios';

const NGODashboard = ({ user }) => {
  const [requests, setRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestForm, setRequestForm] = useState({
    category: '',
    title: '',
    description: '',
    quantity: '',
    urgencyLevel: 'Medium'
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
        // Filter requests created by this NGO
        const myRequests = requestsResponse.data.data.filter(
          request => request.orgId === user.userId
        );
        setRequests(myRequests);
      }

      if (donationsResponse.data.success) {
        // Filter donations for this NGO's requests
        const myRequestIds = requests.map(req => req.requestId);
        const myDonations = donationsResponse.data.data.filter(
          donation => myRequestIds.includes(donation.requestId)
        );
        setDonations(myDonations);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost/careconnect-backend/api/requests.php', {
        ...requestForm,
        orgId: user.userId,
        quantity: parseInt(requestForm.quantity)
      });

      if (response.data.success) {
        setRequestForm({
          category: '',
          title: '',
          description: '',
          quantity: '',
          urgencyLevel: 'Medium'
        });
        setShowRequestForm(false);
        fetchData(); // Refresh data
        alert('Request created successfully!');
      }
    } catch (error) {
      alert('Error creating request: ' + (error.response?.data?.message || 'Unknown error'));
    }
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
            <i className="fas fa-building text-primary me-2"></i>
            NGO Dashboard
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
                  <p className="mb-0">Total Requests</p>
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
                  <p className="mb-0">Total Donations</p>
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
                  <h4>{donations.filter(d => d.status === 'Pending').length}</h4>
                  <p className="mb-0">Pending Donations</p>
                </div>
                <i className="fas fa-clock fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Request Button */}
      <div className="row mb-4">
        <div className="col-12">
          <button 
            className="btn btn-primary"
            onClick={() => setShowRequestForm(!showRequestForm)}
          >
            <i className="fas fa-plus me-2"></i>
            {showRequestForm ? 'Cancel' : 'Create New Request'}
          </button>
        </div>
      </div>

      {/* Request Form */}
      {showRequestForm && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Create New Request</h5>
                <form onSubmit={handleRequestSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Category</label>
                      <select 
                        className="form-select"
                        value={requestForm.category}
                        onChange={(e) => setRequestForm({...requestForm, category: e.target.value})}
                        required
                      >
                        <option value="">Select Category</option>
                        <option value="Food">Food</option>
                        <option value="Clothing">Clothing</option>
                        <option value="Education">Education</option>
                        <option value="Medical">Medical</option>
                        <option value="Shelter">Shelter</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Urgency Level</label>
                      <select 
                        className="form-select"
                        value={requestForm.urgencyLevel}
                        onChange={(e) => setRequestForm({...requestForm, urgencyLevel: e.target.value})}
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Title</label>
                    <input 
                      type="text" 
                      className="form-control"
                      value={requestForm.title}
                      onChange={(e) => setRequestForm({...requestForm, title: e.target.value})}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea 
                      className="form-control"
                      rows="3"
                      value={requestForm.description}
                      onChange={(e) => setRequestForm({...requestForm, description: e.target.value})}
                      required
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Quantity</label>
                    <input 
                      type="number" 
                      className="form-control"
                      value={requestForm.quantity}
                      onChange={(e) => setRequestForm({...requestForm, quantity: e.target.value})}
                      required
                      min="1"
                    />
                  </div>
                  <button type="submit" className="btn btn-success">
                    <i className="fas fa-save me-2"></i>
                    Create Request
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* My Requests */}
      <div className="row mb-4">
        <div className="col-12">
          <h3>My Requests</h3>
          {requests.length === 0 ? (
            <div className="text-center py-4">
              <i className="fas fa-inbox fa-2x text-muted mb-3"></i>
              <p className="text-muted">No requests created yet.</p>
            </div>
          ) : (
            <div className="row">
              {requests.map((request) => (
                <div key={request.requestId} className="col-md-6 mb-3">
                  <div className={`card ${getUrgencyClass(request.urgencyLevel)}`}>
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <span className="badge bg-secondary">{request.category}</span>
                        <span className={`badge ${getUrgencyClass(request.urgencyLevel)}`}>
                          {request.urgencyLevel}
                        </span>
                      </div>
                      <h5 className="card-title">{request.title}</h5>
                      <p className="card-text">{request.description}</p>
                      <div className="d-flex justify-content-between">
                        <small className="text-muted">
                          Quantity: {request.quantity}
                        </small>
                        <small className="text-muted">
                          {new Date(request.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Donations for My Requests */}
      <div className="row">
        <div className="col-12">
          <h3>Donations for My Requests</h3>
          {donations.length === 0 ? (
            <div className="text-center py-4">
              <i className="fas fa-gift fa-2x text-muted mb-3"></i>
              <p className="text-muted">No donations received yet.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Donor</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.map((donation) => (
                    <tr key={donation.donationId}>
                      <td>{donation.requestTitle}</td>
                      <td>{donation.donorName}</td>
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

export default NGODashboard;
