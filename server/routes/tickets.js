const express = require('express');
const { Ticket, User, Category, Comment, Vote } = require('../config/database');
const { authenticateToken, requireAgent } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { sendEmailNotification, emailTemplates } = require('../config/email');

const router = express.Router();

// Create ticket
router.post('/', authenticateToken, upload.single('attachment'), async (req, res) => {
  const { subject, description, category_id, priority } = req.body;
  const userId = req.user.id;
  const attachmentPath = req.file ? req.file.path : null;

  if (!subject || !description) {
    return res.status(400).json({ error: 'Subject and description are required' });
  }

  try {
    const ticket = new Ticket({
      subject,
      description,
      category: category_id,
      user: userId,
      priority: priority || 'medium',
      attachmentPath
    });

    await ticket.save();

    // Send email notification to admins
    try {
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        await sendEmailNotification(
          admin.email,
          'New Ticket Created',
          emailTemplates.newTicket({ subject, description, priority }, req.user)
        );
      }
    } catch (error) {
      console.error('Failed to send email notification:', error);
    }

    res.json({ 
      message: 'Ticket created successfully',
      ticketId: ticket._id 
    });
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({ error: 'Failed to create ticket' });
  }
});

// Get user's tickets with search and filtering
router.get('/my', authenticateToken, async (req, res) => {
  const userId = req.user.id;
  const { status, category, search, sort = 'createdAt', order = 'desc', page = 1, limit = 10 } = req.query;
  
  try {
    let query = { user: userId };
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (search) {
      query.$or = [
        { subject: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const sortOrder = order === 'desc' ? -1 : 1;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const tickets = await Ticket.find(query)
      .populate('category', 'name')
      .populate('assignedTo', 'name')
      .sort({ [sort]: sortOrder })
      .skip(skip)
      .limit(parseInt(limit));

    res.json(tickets);
  } catch (error) {
    console.error('Fetch user tickets error:', error);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

// Get all tickets (for agents and admins) with search and filtering
router.get('/', authenticateToken, requireAgent, async (req, res) => {
  const { status, category, search, assigned_to, sort = 'createdAt', order = 'desc', page = 1, limit = 10 } = req.query;
  
  try {
    let query = {};
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (assigned_to && assigned_to !== 'all') {
      query.assignedTo = assigned_to;
    }
    
    if (search) {
      query.$or = [
        { subject: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const sortOrder = order === 'desc' ? -1 : 1;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const tickets = await Ticket.find(query)
      .populate('category', 'name')
      .populate('user', 'name')
      .populate('assignedTo', 'name')
      .sort({ [sort]: sortOrder })
      .skip(skip)
      .limit(parseInt(limit));

    res.json(tickets);
  } catch (error) {
    console.error('Fetch all tickets error:', error);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

// Get single ticket
router.get('/:id', authenticateToken, async (req, res) => {
  const ticketId = req.params.id;
  const userId = req.user.id;

  try {
    const ticket = await Ticket.findById(ticketId)
      .populate('category', 'name')
      .populate('user', 'name')
      .populate('assignedTo', 'name');

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Check if user has access to this ticket
    if (req.user.role === 'user' && ticket.user._id.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(ticket);
  } catch (error) {
    console.error('Fetch ticket error:', error);
    res.status(500).json({ error: 'Failed to fetch ticket' });
  }
});

// Update ticket status
router.patch('/:id', authenticateToken, requireAgent, async (req, res) => {
  const ticketId = req.params.id;
  const { status, assigned_to } = req.body;

  try {
    const updateData = {};
    if (status) updateData.status = status;
    if (assigned_to) updateData.assignedTo = assigned_to;

    const ticket = await Ticket.findByIdAndUpdate(
      ticketId,
      updateData,
      { new: true }
    ).populate('user', 'email name');

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Send email notification to ticket creator
    if (status && ticket.user) {
      try {
        await sendEmailNotification(
          ticket.user.email,
          'Ticket Status Updated',
          emailTemplates.statusUpdate(ticket, req.user)
        );
      } catch (error) {
        console.error('Failed to send email notification:', error);
      }
    }

    res.json({ message: 'Ticket updated successfully' });
  } catch (error) {
    console.error('Update ticket error:', error);
    res.status(500).json({ error: 'Failed to update ticket' });
  }
});

// Vote on ticket
router.post('/:id/vote', authenticateToken, async (req, res) => {
  const ticketId = req.params.id;
  const { voteType } = req.body;
  const userId = req.user.id;

  if (!['upvote', 'downvote'].includes(voteType)) {
    return res.status(400).json({ error: 'Invalid vote type' });
  }

  try {
    // Check if user already voted
    let existingVote = await Vote.findOne({ ticket: ticketId, user: userId });

    if (existingVote) {
      // Update existing vote
      existingVote.voteType = voteType;
      await existingVote.save();
    } else {
      // Create new vote
      const vote = new Vote({
        ticket: ticketId,
        user: userId,
        voteType
      });
      await vote.save();
    }

    // Update ticket vote counts
    const upvotes = await Vote.countDocuments({ ticket: ticketId, voteType: 'upvote' });
    const downvotes = await Vote.countDocuments({ ticket: ticketId, voteType: 'downvote' });

    await Ticket.findByIdAndUpdate(ticketId, {
      upvotes,
      downvotes
    });

    res.json({ message: 'Vote recorded successfully' });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ error: 'Failed to process vote' });
  }
});

// Add comment to ticket
router.post('/:id/comments', authenticateToken, async (req, res) => {
  const ticketId = req.params.id;
  const { content } = req.body;
  const userId = req.user.id;

  if (!content) {
    return res.status(400).json({ error: 'Comment content is required' });
  }

  try {
    const comment = new Comment({
      ticket: ticketId,
      user: userId,
      content
    });

    await comment.save();
    res.json({ message: 'Comment added successfully' });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// Get ticket comments
router.get('/:id/comments', authenticateToken, async (req, res) => {
  const ticketId = req.params.id;

  try {
    const comments = await Comment.find({ ticket: ticketId })
      .populate('user', 'name')
      .sort({ createdAt: 1 });

    res.json(comments);
  } catch (error) {
    console.error('Fetch comments error:', error);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

module.exports = router; 