import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const TicketDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTicket();
    fetchComments();
  }, [id]);

  const fetchTicket = async () => {
    try {
      const response = await axios.get(`/api/tickets/${id}`);
      setTicket(response.data);
    } catch (error) {
      setError('Failed to fetch ticket details');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await axios.get(`/api/tickets/${id}/comments`);
      setComments(response.data);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setCommentLoading(true);
    try {
      await axios.post(`/api/tickets/${id}/comments`, {
        content: newComment
      });
      setNewComment('');
      fetchComments(); // Refresh comments
    } catch (error) {
      setError('Failed to add comment');
    } finally {
      setCommentLoading(false);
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
    return <div className="loading">Loading ticket details...</div>;
  }

  if (!ticket) {
    return (
      <div className="container">
        <div className="alert alert-danger">
          Ticket not found or you don't have permission to view it.
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="ticket-detail">
        <div className="ticket-detail-header">
          <h1 className="ticket-detail-title">{ticket.subject}</h1>
          <div className="ticket-detail-meta">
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
            <span>Created: {formatDate(ticket.created_at)}</span>
            {ticket.updated_at !== ticket.created_at && (
              <span>Updated: {formatDate(ticket.updated_at)}</span>
            )}
          </div>
        </div>

        <div className="ticket-detail-description">
          <h3>Description</h3>
          <p>{ticket.description}</p>
        </div>

        {ticket.attachment_path && (
          <div className="mb-3">
            <h3>Attachment</h3>
            <p>
              <a 
                href={`http://localhost:3001/${ticket.attachment_path}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                View Attachment
              </a>
            </p>
          </div>
        )}

        <div className="ticket-detail-meta">
          <div>
            <strong>Created by:</strong> {ticket.user_name}
          </div>
          {ticket.assigned_to_name && (
            <div>
              <strong>Assigned to:</strong> {ticket.assigned_to_name}
            </div>
          )}
        </div>
      </div>

      <div className="comments-section">
        <h3>Comments ({comments.length})</h3>
        
        {comments.length === 0 ? (
          <p style={{ color: '#666', fontStyle: 'italic' }}>
            No comments yet. Be the first to add one!
          </p>
        ) : (
          <div>
            {comments.map((comment) => (
              <div key={comment.id} className="comment">
                <div className="comment-header">
                  <span className="comment-author">{comment.user_name}</span>
                  <span className="comment-date">{formatDate(comment.created_at)}</span>
                </div>
                <div className="comment-content">{comment.content}</div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleCommentSubmit} className="comment-form">
          <div className="form-group">
            <label htmlFor="comment" className="form-label">
              Add a comment
            </label>
            <textarea
              id="comment"
              className="form-control"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows="3"
              placeholder="Type your comment here..."
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={commentLoading || !newComment.trim()}
          >
            {commentLoading ? 'Adding Comment...' : 'Add Comment'}
          </button>
        </form>
      </div>

      <div className="text-center mt-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="btn btn-secondary"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default TicketDetail; 