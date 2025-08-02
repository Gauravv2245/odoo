const express = require('express');
const cors = require('cors');
const path = require('path');

// Import configuration and middleware
const { connectDB, initializeDefaultCategories } = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const categoryRoutes = require('./routes/categories');
const ticketRoutes = require('./routes/tickets');
const userRoutes = require('./routes/users');
const statsRoutes = require('./routes/stats');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Connect to MongoDB and initialize
const startServer = async () => {
  try {
    await connectDB();
    await initializeDefaultCategories();
    
    console.log('Database initialized successfully');
    
    // API Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/categories', categoryRoutes);
    app.use('/api/tickets', ticketRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/stats', statsRoutes);

    // Serve frontend
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
    });

    app.listen(PORT, () => {
      console.log(`QuickDesk server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup error:', error);
    process.exit(1);
  }
};

startServer(); 