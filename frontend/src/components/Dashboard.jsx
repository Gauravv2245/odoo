import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({});
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');

  useEffect(() => {
    fetchTickets();
    fetchCategories();
    fetchStats();
  }, [statusFilter, categoryFilter, searchTerm, sortBy, sortOrder]);

  const fetchTickets = async () => {
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        category: categoryFilter,
        search: searchTerm,
        sort: sortBy,
        order: sortOrder
      });
      
      const response = await axios.get(`/api/tickets/my?${params}`);
      setTickets(response.data);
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

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleVote = async (ticketId, voteType) => {
    try {
      await axios.post(`/api/tickets/${ticketId}/vote`, { voteType });
      fetchTickets(); // Refresh to get updated vote counts
    } catch (error) {
      setError('Failed to record vote');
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

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">Welcome back, {user?.name}!</h1>
          <p>Here's an overview of your support tickets.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="stats-card">
          <div className="stats-number">{stats.total || 0}</div>
          <div className="stats-label">Total Tickets</div>
        </div>
        <div className="stats-card">
          <div className="stats-number">{stats.open || 0}</div>
          <div className="stats-label">Open Tickets</div>
        </div>
        <div className="stats-card">
          <div className="stats-number">{stats.in_progress || 0}</div>
          <div className="stats-label">In Progress</div>
        </div>
        <div className="stats-card">
          <div className="stats-number">{stats.resolved || 0}</div>
          <div className="stats-label">Resolved</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="d-flex justify-content-between align-items-center">
            <h2 className="card-title">My Tickets</h2>
            <Link to="/tickets/new" className="btn btn-primary">
              Create New Ticket
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div style={{ padding: '20px', borderBottom: '1px solid #eee' }}>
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
                <option value="upvotes">Most Upvotes</option>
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
              placeholder="Search tickets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ maxWidth: '300px' }}
            />
          </div>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {tickets.length === 0 ? (
          <div className="text-center" style={{ padding: '40px 20px' }}>
            <p>No tickets found matching your filters.</p>
            <Link to="/tickets/new" className="btn btn-primary">
              Create Your First Ticket
            </Link>
          </div>
        ) : (
          <div className="ticket-list">
            {tickets.map((ticket) => (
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
                      <span>Comments: {ticket.comment_count || 0}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '10px' }}>
                      {formatDate(ticket.created_at)}
                    </div>
                    <div className="d-flex" style={{ gap: '10px', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => handleVote(ticket.id, 'upvote')}
                        className="btn btn-sm btn-outline-success"
                        style={{ fontSize: '0.8rem' }}
                      >
                        👍 {ticket.upvotes || 0}
                      </button>
                      <button
                        onClick={() => handleVote(ticket.id, 'downvote')}
                        className="btn btn-sm btn-outline-danger"
                        style={{ fontSize: '0.8rem' }}
                      >
                        👎 {ticket.downvotes || 0}
                      </button>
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard; 