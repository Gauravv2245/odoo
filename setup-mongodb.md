# MongoDB Setup Guide

## Installing MongoDB on Windows

### Option 1: MongoDB Community Server (Recommended)

1. **Download MongoDB Community Server**
   - Go to: https://www.mongodb.com/try/download/community
   - Select "Windows" and "msi" package
   - Download the latest version

2. **Install MongoDB**
   - Run the downloaded .msi file
   - Follow the installation wizard
   - Choose "Complete" installation
   - Install MongoDB Compass (optional but recommended)

3. **Start MongoDB Service**
   ```bash
   # Open Command Prompt as Administrator
   net start MongoDB
   ```

### Option 2: MongoDB Atlas (Cloud - No Local Installation)

1. **Create MongoDB Atlas Account**
   - Go to: https://www.mongodb.com/atlas
   - Sign up for a free account

2. **Create a Cluster**
   - Click "Build a Database"
   - Choose "FREE" tier
   - Select your preferred cloud provider and region
   - Click "Create"

3. **Get Connection String**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password

4. **Update .env file**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quickdesk
   ```

## Alternative: Use MongoDB Memory Server (Development Only)

If you don't want to install MongoDB locally, you can use MongoDB Memory Server for development:

1. **Install MongoDB Memory Server**
   ```bash
   npm install mongodb-memory-server
   ```

2. **Update server/config/database.js**
   ```javascript
   const { MongoMemoryServer } = require('mongodb-memory-server');
   
   let mongoServer;
   
   const connectDB = async () => {
     try {
       mongoServer = await MongoMemoryServer.create();
       const mongoUri = mongoServer.getUri();
       await mongoose.connect(mongoUri);
       console.log('MongoDB Memory Server connected successfully');
     } catch (error) {
       console.error('MongoDB connection error:', error);
       process.exit(1);
     }
   };
   ```

## Testing the Application

After setting up MongoDB:

1. **Create .env file** (if not exists)
   ```env
   MONGODB_URI=mongodb://localhost:27017/quickdesk
   JWT_SECRET=your-secret-key-here
   PORT=3001
   ```

2. **Start the application**
   ```bash
   npm run dev
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB service is running
- Check if port 27017 is available
- Verify connection string in .env file

### Permission Issues
- Run Command Prompt as Administrator
- Check Windows Firewall settings

### Port Issues
- Change PORT in .env file if 3001 is in use
- Kill processes using the required ports 