const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
require('dotenv').config();

let mongoServer;

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/quickdesk';

// Connect to MongoDB
const connectDB = async () => {
  try {
    let mongoUri = MONGODB_URI;
    
    // If no MongoDB URI is provided or local MongoDB is not available, use Memory Server
    if (!process.env.MONGODB_URI) {
      console.log('No MongoDB URI found, using MongoDB Memory Server for development...');
      mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
    }
    
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    
    // If local MongoDB fails, try Memory Server
    if (MONGODB_URI.includes('localhost')) {
      console.log('Local MongoDB not available, switching to Memory Server...');
      try {
        mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();
        await mongoose.connect(mongoUri);
        console.log('MongoDB Memory Server connected successfully');
      } catch (memoryError) {
        console.error('MongoDB Memory Server connection error:', memoryError);
        process.exit(1);
      }
    } else {
      process.exit(1);
    }
  }
};

// User Schema
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['user', 'agent', 'admin'],
    default: 'user'
  }
}, {
  timestamps: true
});

// Category Schema
const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Ticket Schema
const ticketSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed'],
    default: 'open'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  attachmentPath: {
    type: String
  },
  upvotes: {
    type: Number,
    default: 0
  },
  downvotes: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Comment Schema
const commentSchema = new mongoose.Schema({
  ticket: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// Vote Schema
const voteSchema = new mongoose.Schema({
  ticket: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  voteType: {
    type: String,
    enum: ['upvote', 'downvote'],
    required: true
  }
}, {
  timestamps: true
});

// Create unique compound index for votes
voteSchema.index({ ticket: 1, user: 1 }, { unique: true });

// Create Models
const User = mongoose.model('User', userSchema);
const Category = mongoose.model('Category', categorySchema);
const Ticket = mongoose.model('Ticket', ticketSchema);
const Comment = mongoose.model('Comment', commentSchema);
const Vote = mongoose.model('Vote', voteSchema);

// Initialize default categories
const initializeDefaultCategories = async () => {
  const defaultCategories = [
    { name: 'Technical Support', description: 'Hardware and software issues' },
    { name: 'Account Issues', description: 'Login, password, and account problems' },
    { name: 'Feature Request', description: 'New feature suggestions' },
    { name: 'Bug Report', description: 'Software bugs and errors' },
    { name: 'General Inquiry', description: 'General questions and information' }
  ];

  for (const category of defaultCategories) {
    await Category.findOneAndUpdate(
      { name: category.name },
      category,
      { upsert: true, new: true }
    );
  }
  console.log('Default categories initialized');
};

// Graceful shutdown
process.on('SIGINT', async () => {
  if (mongoServer) {
    await mongoServer.stop();
  }
  await mongoose.connection.close();
  process.exit(0);
});

module.exports = {
  connectDB,
  User,
  Category,
  Ticket,
  Comment,
  Vote,
  initializeDefaultCategories
}; 