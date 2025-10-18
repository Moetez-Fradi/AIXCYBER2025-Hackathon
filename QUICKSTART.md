# Quick Start Guide

Get your Real Estate Tokenization Platform running in 5 minutes!

## Prerequisites

- Node.js (v16 or higher)
- MongoDB connection (already configured)
- Hedera testnet account (already configured)

## Installation

1. **Install Dependencies**
```bash
cd /home/skego/Downloads/ESPRIT
npm install
```

2. **Verify Environment Variables**
Your `.env` file is already configured with:
- MongoDB connection string
- Hedera operator ID and private key
- Server port (3000)

3. **Start the Server**

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

4. **Verify Server is Running**
```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "Real Estate Tokenization API is running",
  "timestamp": "2025-10-18T..."
}
```

## Testing with Postman

1. **Import Collection**
   - Open Postman
   - Click "Import"
   - Select `postman/Real-Estate-Tokenization.postman_collection.json`

2. **Run Complete Demo Flow**
   - Follow folders 0-9 in sequence
   - API keys are automatically saved as you go
   - See `postman/README.md` for detailed workflow

3. **Quick Demo (2 minutes)**
   ```
   Folder 1: Create 5 users → Get API keys
   Folder 2: Verify KYC for Owner & Investor
   Folder 3: Owner registers property → Asset created
   Folder 4: Owner issues 1000 fractions → HTS token created
   Folder 5: Request 100 fraction transfer
   Folder 6: Bank + Notary approve → Auto-executes on Hedera
   Folder 7: Record AI risk score → Stored on HCS
   Folder 8: Regulator views immutable audit trail
   ```

## What Happens Behind the Scenes

### When you register an asset:
1. Document hash generated (SHA-256)
2. HCS topic created on Hedera for audit logs
3. Asset stored in MongoDB
4. Registration event logged on blockchain

### When you issue fractions:
1. HTS token created on Hedera testnet
2. Fixed supply of fractions minted
3. Owner receives all fractions
4. Issuance event logged on HCS

### When you transfer fractions:
1. Transfer request created (Pending status)
2. Bank approval recorded
3. Notary approval recorded
4. **Auto-execution**: Transfer executes on Hedera HTS
5. Transfer event logged on HCS
6. Status updated to Executed

### When you record risk score:
1. Valuation + risk score hashed
2. Stored in MongoDB
3. Hash logged on HCS blockchain
4. Accessible to all stakeholders

## API Authentication

All protected endpoints require an API key header:
```bash
curl -H "x-api-key: YOUR_API_KEY_HERE" http://localhost:3000/api/users/profile
```

## Roles & Permissions

| Role | Can Do |
|------|--------|
| **Owner** | Register assets, issue fractions, initiate transfers |
| **Bank** | Approve transfers (financial verification) |
| **Notary** | Approve transfers (legal verification) |
| **Investor** | Request transfers, view portfolio |
| **Regulator** | Read-only access to all data and audit trails |

## Key Endpoints

### User Management
- `POST /api/users/register` - Create user (get API key)
- `POST /api/users/kyc-verify` - Verify KYC
- `GET /api/users/profile` - Get profile

### Assets
- `POST /api/assets/register` - Register property
- `GET /api/assets/:assetId` - Get asset details

### Fractions
- `POST /api/fractions/issue` - Issue fractions (create HTS token)
- `GET /api/fractions/balance` - Get balance

### Transfers
- `POST /api/transfers/request` - Request transfer
- `POST /api/transfers/:id/approve` - Approve (Bank/Notary)
- `GET /api/transfers/:id` - Get transfer status

### Risk Scoring
- `POST /api/risk/record` - Record AI risk score
- `GET /api/risk/:assetId` - Get latest risk score

### Audit
- `GET /api/audit/asset/:assetId` - Get blockchain history
- `GET /api/audit/transfers` - Get all transfers

## Troubleshooting

### Server won't start
- Check MongoDB connection string in `.env`
- Verify Node.js version: `node --version`
- Install dependencies: `npm install`

### Hedera errors
- Verify `HEDERA_OPERATOR_ID` and `HEDERA_OPERATOR_KEY` in `.env`
- Check Hedera testnet status
- Ensure operator account has HBAR balance

### Database errors
- Verify MongoDB Atlas is accessible
- Check network/firewall settings
- Test connection string

### API returns 401
- Verify API key is included in `x-api-key` header
- Re-run user registration to get new API key
- Check Postman collection variables

## Next Steps

1. ✅ **Start Server**: `npm run dev`
2. ✅ **Import Postman Collection**: `postman/Real-Estate-Tokenization.postman_collection.json`
3. ✅ **Run Demo Flow**: Execute folders 0-9 in sequence
4. ✅ **View Blockchain Data**: Check Hedera testnet explorer with your token/topic IDs
5. ✅ **Customize**: Modify controllers, add features, enhance UI

## Production Deployment Checklist

- [ ] Use separate Hedera accounts for each user
- [ ] Implement proper JWT authentication
- [ ] Add rate limiting
- [ ] Setup HTTPS/SSL
- [ ] Configure production MongoDB cluster
- [ ] Add comprehensive logging
- [ ] Implement token association for recipients
- [ ] Add transaction fee handling
- [ ] Setup monitoring and alerts
- [ ] Document API with Swagger/OpenAPI

## Hackathon Demo Tips

1. **Pre-record** token creation (can be slow on testnet)
2. **Show** HCS topic ID and token ID in real-time
3. **Explain** multi-party approval workflow during demo
4. **Highlight** immutable audit trail for regulators
5. **Emphasize** permissioned blockchain vs. public blockchain
6. **Mention** AI integration for risk scoring

## Support

- **Documentation**: See `README.md` and `postman/README.md`
- **API Reference**: Import Postman collection for interactive docs
- **Hedera Docs**: https://docs.hedera.com

## Success! 🎉

Your Real Estate Tokenization Platform is ready to go!

```
http://localhost:3000/api
```

Happy coding! 🚀

