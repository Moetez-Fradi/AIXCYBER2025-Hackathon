# Real Estate Tokenization Platform - Backend

A permissioned blockchain-based platform for real estate tokenization using Hedera Hashgraph (HTS for tokens, HCS for audit logs).

## Features

- **Asset Registration**: Register real estate properties with immutable document hashes
- **Fraction Tokenization**: Issue property fractions as Hedera Token Service (HTS) tokens
- **Permissioned Transfers**: Multi-party approval workflow (Bank + Notary)
- **AI Risk Scoring**: Record valuation and risk assessments on-chain
- **Immutable Audit Trail**: Complete transaction history via Hedera Consensus Service (HCS)
- **Role-Based Access**: Owner, Bank, Notary, Investor, Regulator roles

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Blockchain**: Hedera Hashgraph (Testnet)
  - HTS (Hedera Token Service) for fraction tokens
  - HCS (Hedera Consensus Service) for audit logs
- **Authentication**: API Key-based

## Project Structure

```
/src
  /config        - Database and Hedera configuration
  /models        - MongoDB schemas
  /services      - Hedera HTS & HCS integration
  /controllers   - Business logic
  /middleware    - Authentication & authorization
  /routes        - API endpoints
  /utils         - Helper functions
  server.js      - Main application entry point
```

## Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Environment variables** (.env file already created):
```
NODE_ENV=development
PORT=3000
MONGODB_URI=your_mongodb_connection_string
HEDERA_NETWORK=testnet
HEDERA_OPERATOR_ID=your_hedera_account_id
HEDERA_OPERATOR_KEY=your_hedera_private_key
```

3. **Start the server**:
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## API Endpoints

### User Management
- `POST /api/users/register` - Create user (returns API key)
- `POST /api/users/kyc-verify` - Verify user KYC
- `GET /api/users/profile` - Get user profile

### Asset Management
- `POST /api/assets/register` - Register property (Owner only)
- `GET /api/assets/:assetId` - Get asset details
- `GET /api/assets` - List all assets

### Fraction Management
- `POST /api/fractions/issue` - Issue fractions (Owner only)
- `GET /api/fractions/balance` - Get user's fraction balance

### Transfers
- `POST /api/transfers/request` - Request transfer
- `POST /api/transfers/:id/approve` - Approve transfer (Bank/Notary)
- `GET /api/transfers/:id` - Get transfer details
- `GET /api/transfers` - List user's transfers

### Risk Scoring
- `POST /api/risk/record` - Record AI risk score
- `GET /api/risk/:assetId` - Get latest risk score

### Audit Trail
- `GET /api/audit/asset/:assetId` - Get asset history from blockchain
- `GET /api/audit/transfers` - Get all transfers (Regulator)
- `GET /api/audit/stats` - Get system statistics

## Authentication

All protected endpoints require an API key in the header:
```
x-api-key: your_api_key_here
```

## Roles & Permissions

- **Owner**: Register assets, issue fractions, initiate transfers
- **Bank**: Approve transfers, custody verification
- **Notary**: Legal approval of transfers
- **Investor**: Request transfers, view portfolio
- **Regulator**: Read-only access to all data and audit trails

## Demo Workflow

See `postman/README.md` for complete testing workflow with Postman collection.

### Quick Demo Flow:
1. Create users (Owner, Bank, Notary, Investor)
2. Verify KYC for all users
3. Owner registers property → Asset created
4. Owner issues 1000 fractions → HTS token created
5. Investor requests 100 fractions → Transfer pending
6. Bank approves transfer
7. Notary approves transfer → Transfer auto-executed on blockchain
8. Record AI risk score → Stored on HCS
9. Regulator views audit trail → All events visible

## Hedera Integration

### HTS (Token Service)
- Creates fungible tokens representing property fractions
- Manages token transfers between accounts
- Fixed supply based on total fractions

### HCS (Consensus Service)
- Immutable audit log for all asset events
- Records: registration, issuance, transfers, risk scores
- Queryable by regulators and stakeholders

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Run in production mode
npm start
```

## License

MIT

