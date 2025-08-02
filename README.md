# QuickDesk - Help Desk Solution

A modern, full-stack help desk application built with Node.js, Express, MongoDB, and React.

## Features

- **User Management**: Registration, login, and role-based access control
- **Ticket System**: Create, view, and manage support tickets
- **Categories**: Organize tickets by categories
- **Comments**: Add comments to tickets for better communication
- **Voting System**: Upvote and downvote tickets
- **Email Notifications**: Automatic email notifications for ticket updates
- **File Attachments**: Upload files with tickets
- **Advanced Filtering**: Search and filter tickets by status, category, priority
- **Admin Panel**: Manage users and categories
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication
- **Multer** - File uploads
- **Nodemailer** - Email notifications
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Custom CSS** - Modern, responsive styling

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd quickdesk
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   # MongoDB Connection
   MONGODB_URI=mongodb://localhost:27017/quickdesk
   
   # JWT Secret
   JWT_SECRET=your-secret-key-here
   
   # Email Configuration (optional)
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   
   # Server Configuration
   PORT=3001
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system:
   ```bash
   # On Windows
   net start MongoDB
   
   # On macOS/Linux
   sudo systemctl start mongod
   ```

5. **Run the application**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (admin only)
- `PUT /api/categories/:id` - Update category (admin only)
- `DELETE /api/categories/:id` - Delete category (admin only)

### Tickets
- `POST /api/tickets` - Create ticket
- `GET /api/tickets/my` - Get user's tickets
- `GET /api/tickets` - Get all tickets (agents/admins)
- `GET /api/tickets/:id` - Get single ticket
- `PATCH /api/tickets/:id` - Update ticket status
- `POST /api/tickets/:id/vote` - Vote on ticket
- `POST /api/tickets/:id/comments` - Add comment
- `GET /api/tickets/:id/comments` - Get ticket comments

### Users
- `GET /api/users` - Get all users (admin only)
- `PATCH /api/users/:id/role` - Update user role (admin only)

### Statistics
- `GET /api/stats` - Get ticket statistics

## User Roles

### User
- Create and view their own tickets
- Add comments to tickets
- Vote on tickets
- View ticket status updates

### Agent
- All user permissions
- View all tickets
- Update ticket status and assignment
- Manage ticket workflow

### Admin
- All agent permissions
- Manage user roles
- Create, edit, and delete categories
- Full system access

## Database Schema

### Users
```javascript
{
  email: String (unique),
  password: String (hashed),
  name: String,
  role: String (enum: 'user', 'agent', 'admin'),
  createdAt: Date,
  updatedAt: Date
}
```

### Categories
```javascript
{
  name: String,
  description: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Tickets
```javascript
{
  subject: String,
  description: String,
  category: ObjectId (ref: Category),
  user: ObjectId (ref: User),
  assignedTo: ObjectId (ref: User),
  status: String (enum: 'open', 'in_progress', 'resolved', 'closed'),
  priority: String (enum: 'low', 'medium', 'high', 'urgent'),
  attachmentPath: String,
  upvotes: Number,
  downvotes: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Comments
```javascript
{
  ticket: ObjectId (ref: Ticket),
  user: ObjectId (ref: User),
  content: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Votes
```javascript
{
  ticket: ObjectId (ref: Ticket),
  user: ObjectId (ref: User),
  voteType: String (enum: 'upvote', 'downvote'),
  createdAt: Date,
  updatedAt: Date
}
```

## File Structure

```
quickdesk/
├── server/
│   ├── config/
│   │   ├── database.js      # MongoDB connection and models
│   │   └── email.js         # Email configuration
│   ├── middleware/
│   │   ├── auth.js          # Authentication middleware
│   │   └── upload.js        # File upload middleware
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   ├── categories.js    # Category management routes
│   │   ├── tickets.js       # Ticket management routes
│   │   ├── users.js         # User management routes
│   │   └── stats.js         # Statistics routes
│   └── index.js             # Main server file
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── contexts/        # React contexts
│   │   ├── App.jsx          # Main app component
│   │   ├── App.css          # App styles
│   │   ├── index.css        # Global styles
│   │   └── main.jsx         # App entry point
│   ├── package.json         # Frontend dependencies
│   └── vite.config.js       # Vite configuration
├── uploads/                 # File uploads directory
├── package.json             # Backend dependencies
└── README.md               # This file
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check the connection string in `.env`
   - Verify MongoDB is installed and accessible

2. **Port Already in Use**
   - Change the PORT in `.env`
   - Kill processes using the default ports

3. **Email Notifications Not Working**
   - Configure email settings in `.env`
   - Use Gmail App Password for Gmail
   - Check email service provider settings

4. **File Upload Issues**
   - Ensure `uploads/` directory exists
   - Check file size limits
   - Verify file type restrictions

### Development Commands

```bash
# Install all dependencies
npm run install-all

# Start development servers
npm run dev

# Start only backend
npm run server

# Start only frontend
npm run client

# Build for production
npm run build

# Start production server
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please create an issue in the repository. 