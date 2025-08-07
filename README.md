# Tamper-Proof Access and Audit System

A comprehensive full-stack application for securing Industrial Control Systems (ICS) using Multi-Factor Authentication (MFA) and Permissioned Blockchain (Hyperledger Fabric) for immutable audit logging.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌────────────────────┐
│   React Client  │────│  Express Server  │────│  Hyperledger       │
│   (Frontend)    │    │  (REST API)      │    │  Fabric Network    │
└─────────────────┘    └──────────────────┘    └────────────────────┘
                              │
                       ┌──────────────────┐
                       │    MongoDB       │
                       │    (Caching)     │
                       └──────────────────┘
```

## 🚀 Features

### 🔐 Multi-Factor Authentication
- **Time-based OTP (TOTP)** using Google Authenticator
- **QR Code generation** for easy MFA setup
- **Role-based access control** (Admin, Operator, User)
- **Account lockout protection** after failed attempts

### 🔗 Blockchain Integration
- **Hyperledger Fabric** for immutable audit logs
- **Smart contracts** for access event logging
- **Tamper-proof records** with cryptographic verification
- **Distributed ledger** across multiple organizations

### 📊 Real-time Monitoring
- **Security dashboard** with live metrics
- **Audit log viewer** with filtering and search
- **Security alerts** for suspicious activities
- **Export capabilities** for compliance reporting

### 🛡️ Industrial-Grade Security
- **JWT-based sessions** with configurable timeout
- **Password hashing** with bcrypt (12 rounds)
- **Rate limiting** and DDoS protection
- **TLS encryption** for all communications

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Axios** for API communication
- **Lucide React** for icons
- **Date-fns** for date handling

### Backend
- **Node.js** with Express
- **MongoDB** for user data and caching
- **Hyperledger Fabric SDK** for blockchain
- **Speakeasy** for TOTP generation
- **bcryptjs** for password hashing
- **jsonwebtoken** for JWT tokens

### Blockchain
- **Hyperledger Fabric 2.5**
- **Node.js Chaincode**
- **Docker Compose** for network orchestration
- **CouchDB** for world state database

## 📋 Prerequisites

### For Development
- Node.js 18+
- Docker & Docker Compose
- MongoDB (optional, falls back to mock data)

### For Production
- Hyperledger Fabric network
- MongoDB cluster
- SSL certificates
- Load balancer

## 🚀 Quick Start

### 1. Clone and Install Dependencies
```bash
git clone <repository-url>
cd tamper-proof-access-system
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Start Development Servers
```bash
# Start backend server
npm run server

# In another terminal, start frontend
npm run dev

# Or start both together
npm run dev:full
```

### 4. Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **API Health Check**: http://localhost:3001/api/health

## 🔧 Configuration

### Environment Variables

```env
# Server
PORT=3001
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/tamper-proof-access

# Security
JWT_SECRET=your-super-secure-jwt-secret-change-in-production
BCRYPT_ROUNDS=12

# MFA
MFA_ISSUER=TamperProofAccess
MFA_WINDOW=2

# Fabric Network
FABRIC_NETWORK_PATH=./network
FABRIC_CHANNEL_NAME=mychannel
FABRIC_CHAINCODE_NAME=accesscontrol
```

### Hyperledger Fabric Network

The system includes a complete Fabric network configuration:

```bash
# Start the blockchain network (production)
cd network
chmod +x scripts/start-network.sh
./scripts/start-network.sh
```

**Note**: In the WebContainer environment, the Fabric network runs in mock mode. For production deployment, you'll need a real Fabric network.

## 📚 API Documentation

### Authentication Endpoints

```typescript
POST /api/auth/register     // Register new user
POST /api/auth/login        // Initial login (credentials)
POST /api/auth/verify-mfa   // Verify MFA token
GET  /api/auth/verify       // Verify JWT token
POST /api/auth/logout       // Logout user
```

### Logs Endpoints

```typescript
GET  /api/logs/stats        // Dashboard statistics
GET  /api/logs/:userId      // User access logs
POST /api/logs              // Create new log entry
```

### Admin Endpoints

```typescript
GET    /api/admin/users           // Get all users
PATCH  /api/admin/users/:id/status // Update user status
GET    /api/admin/alerts          // Security alerts
```

## 🎨 User Interface

### Login Flow
1. **Credentials Entry** - Username and password
2. **MFA Verification** - 6-digit TOTP code
3. **Dashboard Access** - Role-based landing page

### Dashboard Features
- **Real-time metrics** (login attempts, success rates)
- **System status** indicators
- **Recent activity** feed
- **Quick navigation** to logs and admin areas

### Audit Logs
- **Filterable table** with search functionality
- **Export to CSV** for compliance
- **Status indicators** (success, failed, pending)
- **Detailed timestamps** and IP tracking

### Admin Panel
- **User management** with role assignment
- **Account status control** (active/locked/inactive)
- **Security alerts** dashboard
- **System configuration** options

## 🔐 Security Features

### Authentication Security
- **Multi-factor authentication** required for all users
- **Time-based OTP** with configurable window
- **Account lockout** after failed attempts
- **Session management** with automatic timeout

### Data Protection
- **Blockchain immutability** for audit trails
- **Cryptographic signatures** for log integrity
- **Role-based access control** throughout system
- **Secure password storage** with bcrypt

### Network Security
- **TLS encryption** for all communications
- **CORS protection** with whitelist
- **Helmet middleware** for security headers
- **Input validation** and sanitization

## 🧪 Testing

```bash
# Run backend tests
npm run test:server

# Run frontend tests
npm run test:client

# Run integration tests
npm run test:integration
```

## 🚀 Deployment

### Production Checklist
- [ ] Update JWT_SECRET in production
- [ ] Configure MongoDB cluster
- [ ] Set up Hyperledger Fabric network
- [ ] Configure SSL certificates
- [ ] Set up monitoring and logging
- [ ] Configure backup strategies
- [ ] Update CORS whitelist

### Docker Deployment
```bash
# Build production image
docker build -t tamper-proof-access .

# Run with docker-compose
docker-compose -f docker-compose.prod.yml up -d
```

## 📊 Monitoring

### Metrics to Track
- **Login success/failure rates**
- **MFA verification attempts**
- **Blockchain transaction success**
- **API response times**
- **Active user sessions**

### Alerting
- **Multiple failed login attempts**
- **Unusual access patterns**
- **Blockchain network issues**
- **System performance degradation**

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- **Documentation**: Check this README and inline comments
- **Issues**: Create an issue on GitHub
- **Security**: Report security issues privately

## 🔗 Related Technologies

- [Hyperledger Fabric](https://hyperledger-fabric.readthedocs.io/)
- [React Documentation](https://reactjs.org/docs/)
- [Express.js Guide](https://expressjs.com/en/guide/)
- [MongoDB Manual](https://docs.mongodb.com/manual/)
- [JWT Introduction](https://jwt.io/introduction/)

---

**Built for Industrial Control Systems Security** 🏭🔒