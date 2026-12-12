import React, { useState } from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { api } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const CreateRequestForm = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'food',
    quantity: '',
    urgencyLevel: 'medium',
    location: '',
    imageURL: ''
  });
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!user?.userId) throw new Error('You must be logged in as NGO to create requests');
      const requestData = { 
        ...formData, 
        orgId: user.userId,
        quantity: formData.quantity ? parseInt(formData.quantity) : null 
      };
      await api.post('/requests', requestData);
      toast.success('Request created successfully!');
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: 'food', label: 'Food', icon: '🍎' },
    { value: 'clothes', label: 'Clothes', icon: '👕' },
    { value: 'money', label: 'Money', icon: '💰' },
    { value: 'beds', label: 'Beds', icon: '🛏️' }
  ];

  const urgencyLevels = [
    { value: 'low', label: 'Low', color: 'text-green-600' },
    { value: 'medium', label: 'Medium', color: 'text-yellow-600' },
    { value: 'high', label: 'High', color: 'text-red-600' }
  ];

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Request Title *</label>
          <input type="text" name="title" value={formData.title} onChange={handleChange} className="input-field" placeholder="e.g., Need food supplies for 50 families" required />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
          <textarea name="description" value={formData.description} onChange={handleChange} className="input-field" rows="4" placeholder="Provide detailed information about what you need and why..." required />
        </div>

        {/* Category and Urgency */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
            <div className="grid grid-cols-2 gap-3">
              {categories.map((category) => (
                <label key={category.value} className={`relative flex items-center p-3 border rounded-lg cursor-pointer ${formData.category === category.value ? 'border-primary-500 bg-primary-50' : 'border-gray-300'}`}>
                  <input type="radio" name="category" value={category.value} checked={formData.category === category.value} onChange={handleChange} className="sr-only" />
                  <span className="text-2xl mr-2">{category.icon}</span>
                  <span className="text-sm font-medium">{category.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Urgency Level *</label>
            <div className="space-y-2">
              {urgencyLevels.map((urgency) => (
                <label key={urgency.value} className={`relative flex items-center p-3 border rounded-lg cursor-pointer ${formData.urgencyLevel === urgency.value ? 'border-primary-500 bg-primary-50' : 'border-gray-300'}`}>
                  <input type="radio" name="urgencyLevel" value={urgency.value} checked={formData.urgencyLevel === urgency.value} onChange={handleChange} className="sr-only" />
                  <AlertCircle className={`w-5 h-5 mr-2 ${urgency.color}`} />
                  <span className="text-sm font-medium">{urgency.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Quantity and Location */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quantity (Optional)</label>
            <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} className="input-field" placeholder="e.g., 50" min="1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
            <input type="text" name="location" value={formData.location} onChange={handleChange} className="input-field" placeholder="e.g., Mumbai, Maharashtra" required />
          </div>
        </div>

        {/* Image URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Image URL (Optional)</label>
          <div className="relative">
            <Upload className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input type="url" name="imageURL" value={formData.imageURL} onChange={handleChange} className="input-field pl-10" placeholder="https://example.com/image.jpg" />
          </div>
          <p className="text-sm text-gray-500 mt-1">Add an image URL to help donors understand your request better</p>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3 pt-6 border-t border-gray-200">
          {onCancel && (
            <button type="button" onClick={onCancel} className="flex-1 btn-outline">Cancel</button>
          )}
          <button type="submit" disabled={loading} className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed">{loading ? 'Creating Request...' : 'Create Request'}</button>
        </div>
      </form>
    </div>
  );
};

export default CreateRequestForm;


