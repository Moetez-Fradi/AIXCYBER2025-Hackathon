# Postman Testing Workflow

Complete testing workflow for the Real Estate Tokenization Platform API.

## Setup

1. **Import Collection**: Import `Real-Estate-Tokenization.postman_collection.json` into Postman
2. **Environment Variables**: The collection uses collection variables (automatically managed)
3. **Base URL**: Default is `http://localhost:3000/api` (change if needed)

## Complete Demo Flow

Follow these folders in order to execute the complete demo:

### 0. Health Check
- **API Health Check**: Verify the server is running

### 1. User Registration
Create 5 users with different roles:
- **Create Owner User**: Property owner → Saves API key automatically
- **Create Bank User**: Financial institution → Saves API key
- **Create Notary User**: Legal verification → Saves API key
- **Create Investor User**: Fraction buyer → Saves API key
- **Create Regulator User**: Compliance oversight → Saves API key

**Expected Result**: Each request returns API keys that are automatically stored in collection variables.

### 2. KYC Verification
Mock KYC verification for users:
- **Verify Owner KYC**: Enable Owner to register assets
- **Verify Investor KYC**: Enable Investor to receive fractions

**Expected Result**: Users are marked as KYC verified.

### 3. Asset Registration
Owner registers a property on the blockchain:
- **Register Property**: Creates asset, generates document hash, creates HCS topic
- **Get Asset Details**: View registered asset
- **List All Assets**: View all assets in the system

**Expected Result**: 
- Asset registered with unique ID
- Document hash generated
- HCS topic created for audit trail
- Asset ID stored in collection variables

### 4. Fraction Issuance
Owner issues fractions as Hedera tokens:
- **Issue Fractions (HTS Token)**: Creates HTS token with 1000 supply
- **Get Owner Balance**: Verify owner holds all fractions

**Expected Result**:
- HTS token created on Hedera testnet
- Token ID stored in collection variables
- Owner holds 1000 fractions
- Event logged on HCS

### 5. Transfer Request
Investor requests to purchase fractions:
- **Request Transfer (Investor)**: Create transfer request for 100 fractions
- **Get Transfer Status**: View pending transfer

**Expected Result**:
- Transfer created with status "Pending"
- Awaiting Bank and Notary approvals
- Transfer ID stored in collection variables

### 6. Transfer Approvals
Multi-party approval workflow:
- **Bank Approves Transfer**: Bank provides financial approval
- **Notary Approves Transfer**: Notary provides legal approval → **Auto-executes transfer**
- **Verify Transfer Executed**: Confirm transfer completed on blockchain

**Expected Result**:
- After Bank approval: status remains "Pending"
- After Notary approval: transfer automatically executes on Hedera
- Status changes to "Executed"
- Transaction hash recorded
- Event logged on HCS

### 7. AI Risk Scoring
Record AI-generated valuation and risk assessment:
- **Record Risk Score**: Store valuation ($850k) and risk score (0.12)
- **Get Latest Risk Score**: View current risk assessment
- **Get Risk Score History**: View all historical risk scores

**Expected Result**:
- Risk score recorded with hash
- Logged on HCS blockchain
- Accessible to all stakeholders

### 8. Audit & Compliance
Regulator views immutable audit trail:
- **Get Asset History (Blockchain)**: View all events from HCS
- **Get All Transfers (Regulator)**: View all system transfers
- **Get System Statistics**: View platform statistics

**Expected Result**:
- Complete immutable history from HCS:
  - Asset registration
  - Fraction issuance
  - Transfer execution
  - Risk score recording
- All events timestamped and verifiable

### 9. User Profiles
View user portfolios:
- **Get Owner Profile**: View owner's assets and holdings
- **Get Investor Profile**: View investor's holdings
- **List All Users (Regulator)**: View all system users

**Expected Result**:
- Each user sees their assets and fractions
- Regulator has full system visibility

## Key Features Demonstrated

### ✅ Blockchain Integration
- **HTS (Token Service)**: Fungible tokens for property fractions
- **HCS (Consensus Service)**: Immutable audit log for all events
- **Hedera Testnet**: Real blockchain transactions

### ✅ Permissioned Access
- **Role-Based**: Owner, Bank, Notary, Investor, Regulator
- **KYC Required**: Only verified users can transact
- **API Key Auth**: Secure endpoint access

### ✅ Business Logic
- **Multi-Party Approval**: Bank + Notary required for transfers
- **Auto-Execution**: Transfer executes when fully approved
- **Immutable Records**: All events logged on blockchain

### ✅ AI Integration
- **Risk Scoring**: AI valuations stored on-chain
- **Audit Trail**: Complete history accessible to regulators

## Testing Tips

### Sequential Execution
Run folders in order (0 → 9) for the complete flow. API keys and IDs are automatically stored.

### Individual Testing
After running the full flow once, you can test individual endpoints with stored variables.

### Error Testing
Try these scenarios to test validation:
- Transfer without KYC verification
- Issue fractions with wrong role
- Approve transfer without required role

### Collection Variables
All important values are auto-stored:
- `owner_api_key`, `bank_api_key`, `notary_api_key`, `investor_api_key`, `regulator_api_key`
- `owner_user_id`, `investor_user_id`
- `asset_id`, `token_id`, `transfer_id`

## Hackathon Demo Script (2 minutes)

1. **Setup** (10s): Show health check, explain architecture
2. **Users** (20s): Create Owner, Bank, Notary, Investor (run folder 1)
3. **Asset** (15s): Owner registers property → Show HCS topic created
4. **Fractions** (15s): Owner issues 1000 fractions → Show HTS token
5. **Transfer** (30s): 
   - Investor requests 100 fractions
   - Bank approves
   - Notary approves → Auto-executes
6. **AI Risk** (15s): Record AI valuation/risk → Show blockchain hash
7. **Audit** (15s): Regulator views complete immutable history
8. **Summary** (10s): Highlight permissioned blockchain, multi-party approval, AI integration

## Success Criteria

- ✅ All requests return 2xx status codes
- ✅ HTS token created on Hedera
- ✅ HCS audit trail contains all events
- ✅ Transfer requires both Bank and Notary approval
- ✅ Only KYC-verified users can transact
- ✅ Regulator has read-only access to all data

## Troubleshooting

### API Key Not Working
- Re-run user registration requests to regenerate keys
- Check collection variables are properly set

### Hedera Errors
- Verify `.env` has correct operator ID and private key
- Ensure Hedera testnet is accessible
- Check operator account has sufficient HBAR balance

### Transfer Not Executing
- Verify both Bank AND Notary have approved
- Check user KYC status
- Verify asset has issued fractions

### HCS Messages Not Appearing
- HCS message retrieval may take a few seconds
- Try refreshing the audit endpoint
- Check topic ID is correct

## Additional Notes

- **MVP Simplification**: For hackathon, all users share the same Hedera account ID
- **Production Enhancement**: Each user would have their own Hedera account
- **Token Association**: In production, tokens must be associated with recipient accounts first
- **Gas Fees**: Operator account pays for all transactions in MVP

## Contact & Support

For issues or questions about the API, refer to the main README.md or API documentation.

