import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const TicketList = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [assignedFilter, setAssignedFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchTickets();
    fetchCategories();
    fetchAgents();
  }, [statusFilter, priorityFilter, categoryFilter, assignedFilter, searchTerm, sortBy, sortOrder, currentPage]);

  const fetchTickets = async () => {
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        priority: priorityFilter,
        category: categoryFilter,
        assigned_to: assignedFilter,
        search: searchTerm,
        sort: sortBy,
        order: sortOrder,
        page: currentPage,
        limit: 10
      });
      
      const response = await axios.get(`/api/tickets?${params}`);
      setTickets(response.data);
      
      // Calculate total pages (you might want to get this from the API)
      setTotalPages(Math.ceil(response.data.length / 10));
    } catch (error) {
      setError('Failed to fetch tickets');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchAgents = async () => {
    try {
      const response = await axios.get('/api/users');
      setAgents(response.data.filter(user => user.role === 'agent' || user.role === 'admin'));
    } catch (error) {
      console.error('Failed to fetch agents:', error);
    }
  };

  const handleStatusUpdate = async (ticketId, newStatus) => {
    try {
      await axios.patch(`/api/tickets/${ticketId}`, {
        status: newStatus
      });
      fetchTickets(); // Refresh the list
    } catch (error) {
      setError('Failed to update ticket status');
    }
  };

  const handleAssignment = async (ticketId, agentId) => {
    try {
      await axios.patch(`/api/tickets/${ticketId}`, {
        assigned_to: agentId
      });
      fetchTickets(); // Refresh the list
    } catch (error) {
      setError('Failed to assign ticket');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'open':
        return 'badge badge-primary';
      case 'in_progress':
        return 'badge badge-warning';
      case 'resolved':
        return 'badge badge-success';
      case 'closed':
        return 'badge badge-secondary';
      default:
        return 'badge badge-secondary';
    }
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'low':
        return 'badge badge-secondary';
      case 'medium':
        return 'badge badge-primary';
      case 'high':
        return 'badge badge-warning';
      case 'urgent':
        return 'badge badge-danger';
      default:
        return 'badge badge-primary';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setAssignedFilter('all');
    setSearchTerm('');
    setSortBy('created_at');
    setSortOrder('DESC');
    setCurrentPage(1);
  };

  if (loading) {
    return <div className="loading">Loading tickets...</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">All Tickets</h1>
          <p>Manage and respond to support tickets</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="d-flex justify-content-between align-items-center">
            <h2 className="card-title">Filters & Search</h2>
            <button onClick={clearFilters} className="btn btn-secondary">
              Clear Filters
            </button>
          </div>
        </div>

        <div style={{ padding: '20px' }}>
          <div className="d-flex" style={{ gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div>
              <label className="form-label">Status</label>
              <select
                className="form-control"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: 'auto' }}
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="form-label">Priority</label>
              <select
                className="form-control"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                style={{ width: 'auto' }}
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={{ width: 'auto' }}
              >
                <option value="all">All Categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Assigned To</label>
              <select
                className="form-control"
                value={assignedFilter}
                onChange={(e) => setAssignedFilter(e.target.value)}
                style={{ width: 'auto' }}
              >
                <option value="all">All Agents</option>
                <option value="unassigned">Unassigned</option>
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Sort By</label>
              <select
                className="form-control"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ width: 'auto' }}
              >
                <option value="created_at">Date Created</option>
                <option value="updated_at">Last Updated</option>
                <option value="comment_count">Most Comments</option>
                <option value="priority">Priority</option>
              </select>
            </div>
            <div>
              <label className="form-label">Order</label>
              <select
                className="form-control"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                style={{ width: 'auto' }}
              >
                <option value="DESC">Newest First</option>
                <option value="ASC">Oldest First</option>
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">Search</label>
            <input
              type="text"
              className="form-control"
              placeholder="Search tickets by subject, description, or user name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ maxWidth: '400px' }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="ticket-list">
        {tickets.length === 0 ? (
          <div className="text-center" style={{ padding: '40px 20px' }}>
            <p>No tickets found matching the current filters.</p>
          </div>
        ) : (
          tickets.map((ticket) => (
            <div key={ticket.id} className="ticket-item">
              <div className="ticket-header">
                <div>
                  <h3 className="ticket-title">
                    <Link 
                      to={`/tickets/${ticket.id}`}
                      style={{ color: 'inherit', textDecoration: 'none' }}
                    >
                      {ticket.subject}
                    </Link>
                  </h3>
                  <div className="ticket-meta">
                    <span className={getStatusBadgeClass(ticket.status)}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                    <span className={getPriorityBadgeClass(ticket.priority)}>
                      {ticket.priority}
                    </span>
                    {ticket.category_name && (
                      <span className="badge badge-secondary">
                        {ticket.category_name}
                      </span>
                    )}
                    <span>By: {ticket.user_name}</span>
                    <span>Comments: {ticket.comment_count || 0}</span>
                    {ticket.assigned_to_name && (
                      <span>Assigned to: {ticket.assigned_to_name}</span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '10px' }}>
                    {formatDate(ticket.created_at)}
                  </div>
                  <div className="d-flex" style={{ gap: '10px', flexDirection: 'column' }}>
                    <select
                      className="form-control"
                      value={ticket.status}
                      onChange={(e) => handleStatusUpdate(ticket.id, e.target.value)}
                      style={{ width: 'auto', fontSize: '0.8rem' }}
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                    <select
                      className="form-control"
                      value={ticket.assigned_to || 'unassigned'}
                      onChange={(e) => handleAssignment(ticket.id, e.target.value === 'unassigned' ? null : e.target.value)}
                      style={{ width: 'auto', fontSize: '0.8rem' }}
                    >
                      <option value="unassigned">Unassigned</option>
                      {agents.map((agent) => (
                        <option key={agent.id} value={agent.id}>
                          {agent.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <p className="ticket-description">
                {ticket.description.length > 150 
                  ? `${ticket.description.substring(0, 150)}...` 
                  : ticket.description
                }
              </p>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="text-center mt-3">
          <div className="d-flex justify-content-center" style={{ gap: '10px' }}>
            <button
              className="btn btn-secondary"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span style={{ padding: '10px' }}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="btn btn-secondary"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      )}

      <div className="text-center mt-3">
        <Link to="/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default TicketList; 