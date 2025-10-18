# Complete Testing Workflow - Real Estate Tokenization Platform

This document provides a step-by-step testing workflow to verify all functionality of your platform.

## 🚀 Quick Start

Your server should be running at: `http://localhost:3000`

If not, start it:
```bash
cd /home/skego/Downloads/ESPRIT
npm start
```

---

## 📋 Test Workflow Overview

1. **System Health Check** - Verify server is running
2. **User Registration** - Create 5 users with different roles
3. **KYC Verification** - Verify users for transactions
4. **Asset Registration** - Owner registers a property
5. **Fraction Issuance** - Create HTS token for property fractions
6. **Transfer Request** - Investor requests fractions
7. **Multi-Party Approval** - Bank and Notary approve transfer
8. **Transfer Execution** - Automatic execution on Hedera blockchain
9. **Risk Scoring** - Record AI valuation and risk assessment
10. **Audit Trail** - Regulator views complete blockchain history
11. **Balance & Portfolio Check** - Verify final state

---

## ✅ Step 1: System Health Check

### Verify Server is Running

**cURL Command:**
```bash
curl -X GET http://localhost:3000/api/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Real Estate Tokenization API is running",
  "timestamp": "2025-10-18T..."
}
```

**Postman:**
- Folder: `0. Health Check`
- Request: `API Health Check`
- Method: GET
- No authentication required

---

## 👥 Step 2: User Registration

Create 5 users with different roles. **Save the API keys from each response!**

### 2.1 Create Owner User

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Owner",
    "email": "owner@realestate.com",
    "role": "Owner",
    "hederaAccountId": "0.0.7092377"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "userId": "USER_1729...",
    "name": "John Owner",
    "email": "owner@realestate.com",
    "role": "Owner",
    "apiKey": "a1b2c3d4e5f6...",  // 👈 SAVE THIS!
    "kycVerified": false,
    "hederaAccountId": "0.0.7092377"
  }
}
```

**📝 SAVE:** `OWNER_API_KEY` and `OWNER_USER_ID`

### 2.2 Create Bank User

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Global Bank",
    "email": "bank@financial.com",
    "role": "Bank",
    "hederaAccountId": "0.0.7092377"
  }'
```

**📝 SAVE:** `BANK_API_KEY`

### 2.3 Create Notary User

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Legal Notary Services",
    "email": "notary@legal.com",
    "role": "Notary",
    "hederaAccountId": "0.0.7092377"
  }'
```

**📝 SAVE:** `NOTARY_API_KEY`

### 2.4 Create Investor User

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Investor",
    "email": "investor@wealth.com",
    "role": "Investor",
    "hederaAccountId": "0.0.7092377"
  }'
```

**📝 SAVE:** `INVESTOR_API_KEY` and `INVESTOR_USER_ID`

### 2.5 Create Regulator User

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Financial Regulator",
    "email": "regulator@gov.com",
    "role": "Regulator",
    "hederaAccountId": "0.0.7092377"
  }'
```

**📝 SAVE:** `REGULATOR_API_KEY`

**Postman:**
- Folder: `1. User Registration`
- Run all 5 requests
- API keys auto-save to collection variables

---

## ✅ Step 3: KYC Verification

Verify KYC for users who will transact (Owner and Investor).

### 3.1 Verify Owner KYC

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/users/kyc-verify \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_1729..."
  }'
```
*Replace `USER_1729...` with actual `OWNER_USER_ID`*

**Expected Response:**
```json
{
  "success": true,
  "message": "KYC verified successfully",
  "data": {
    "userId": "USER_1729...",
    "kycVerified": true
  }
}
```

### 3.2 Verify Investor KYC

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/users/kyc-verify \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_1729..."
  }'
```
*Replace with `INVESTOR_USER_ID`*

**Postman:**
- Folder: `2. KYC Verification`
- Both requests use saved user IDs automatically

---

## 🏠 Step 4: Asset Registration

Owner registers a property on the blockchain.

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/assets/register \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_OWNER_API_KEY" \
  -d '{
    "type": "House",
    "description": "Luxury 3-bedroom villa in downtown area with modern amenities",
    "location": "123 Main Street, New York, NY",
    "totalFractions": 1000,
    "documentContent": "Property deed and legal documents for 123 Main Street"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Asset registered successfully",
  "data": {
    "assetId": "ASSET_1729...",  // 👈 SAVE THIS!
    "docHash": "abc123...",
    "type": "House",
    "description": "Luxury 3-bedroom villa...",
    "location": "123 Main Street, New York, NY",
    "owner": "USER_1729...",
    "totalFractions": 1000,
    "hcsTopicId": "0.0.XXXXX",  // 👈 HCS Topic Created!
    "status": "Registered",
    "timestamp": "2025-10-18T..."
  }
}
```

**What Happened:**
- ✅ SHA-256 hash generated from document content
- ✅ HCS topic created on Hedera for audit logs
- ✅ Asset metadata stored in MongoDB
- ✅ Registration event logged on HCS blockchain

**📝 SAVE:** `ASSET_ID` and `HCS_TOPIC_ID`

**Postman:**
- Folder: `3. Asset Registration`
- Request: `Register Property`
- Asset ID auto-saves to collection variables

---

## 🪙 Step 5: Fraction Issuance (HTS Token Creation)

Owner issues fractions as Hedera tokens.

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/fractions/issue \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_OWNER_API_KEY" \
  -d '{
    "assetId": "ASSET_1729..."
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Fractions issued successfully",
  "data": {
    "assetId": "ASSET_1729...",
    "htsTokenId": "0.0.XXXXX",  // 👈 HTS Token Created!
    "totalFractions": 1000,
    "owner": "USER_1729...",
    "status": "Issued"
  }
}
```

**What Happened:**
- ✅ HTS fungible token created on Hedera testnet
- ✅ 1000 tokens minted to owner's account
- ✅ Fixed supply (cannot mint more)
- ✅ Issuance event logged on HCS
- ✅ Asset status updated to "Issued"

**📝 SAVE:** `HTS_TOKEN_ID`

**Verify Token on Hedera:**
Visit: `https://hashscan.io/testnet/token/0.0.XXXXX`

**Postman:**
- Folder: `4. Fraction Issuance`
- Request: `Issue Fractions (HTS Token)`
- Token ID auto-saves to collection variables

---

## 📝 Step 6: Transfer Request

Investor (or Owner) requests to transfer fractions.

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/transfers/request \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_OWNER_API_KEY" \
  -d '{
    "assetId": "ASSET_1729...",
    "to": "USER_1729...",
    "fractions": 100
  }'
```
*`to` should be the `INVESTOR_USER_ID`*

**Expected Response:**
```json
{
  "success": true,
  "message": "Transfer request created. Awaiting Bank and Notary approval.",
  "data": {
    "transferId": "TRANSFER_1729...",  // 👈 SAVE THIS!
    "assetId": "ASSET_1729...",
    "from": "USER_1729...",
    "to": "USER_1729...",
    "fractions": 100,
    "status": "Pending",
    "approvals": {
      "bank": false,
      "notary": false
    },
    "timestamp": "2025-10-18T..."
  }
}
```

**What Happened:**
- ✅ Transfer request created in database
- ✅ Status set to "Pending"
- ✅ Awaiting Bank and Notary approvals
- ⏳ Token transfer NOT executed yet

**📝 SAVE:** `TRANSFER_ID`

**Postman:**
- Folder: `5. Transfer Request`
- Request: `Request Transfer (Investor)`
- Transfer ID auto-saves to collection variables

---

## ✅ Step 7: Multi-Party Approval Workflow

Both Bank and Notary must approve before execution.

### 7.1 Bank Approves Transfer

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/transfers/TRANSFER_1729.../approve \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_BANK_API_KEY" \
  -d '{
    "approved": true,
    "comments": "Financial verification complete. Transfer approved."
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Transfer bank approval recorded",
  "data": {
    "transferId": "TRANSFER_1729...",
    "status": "Pending",  // Still pending (needs Notary)
    "approvals": {
      "bank": true,  // ✅
      "notary": false  // ⏳
    }
  }
}
```

**Status:** Transfer still pending (needs Notary approval)

### 7.2 Notary Approves Transfer (Auto-Executes!)

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/transfers/TRANSFER_1729.../approve \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_NOTARY_API_KEY" \
  -d '{
    "approved": true,
    "comments": "Legal verification complete. Transfer approved."
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Transfer approved and executed successfully",  // 🎉
  "data": {
    "transferId": "TRANSFER_1729...",
    "status": "Executed",  // ✅ AUTO-EXECUTED!
    "approvals": {
      "bank": true,  // ✅
      "notary": true  // ✅
    },
    "txHash": "0.0.7092377@1729..."  // 👈 Hedera Transaction Hash!
  }
}
```

**What Happened:**
- ✅ Both approvals received → Auto-execution triggered
- ✅ 100 tokens transferred on Hedera blockchain
- ✅ Transfer status changed to "Executed"
- ✅ Transaction hash recorded
- ✅ Transfer event logged on HCS
- ✅ Approval records stored in database

**🎉 The transfer is now LIVE on Hedera blockchain!**

**Verify Transaction on Hedera:**
Visit: `https://hashscan.io/testnet/transaction/[txHash]`

**Postman:**
- Folder: `6. Transfer Approvals`
- Request: `Bank Approves Transfer`
- Request: `Notary Approves Transfer (Auto-Execute)`
- Request: `Verify Transfer Executed`

---

## 📊 Step 8: AI Risk Scoring

Record AI-generated valuation and risk assessment.

**cURL Command:**
```bash
curl -X POST http://localhost:3000/api/risk/record \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_OWNER_API_KEY" \
  -d '{
    "assetId": "ASSET_1729...",
    "valuation": 850000,
    "riskScore": 0.12,
    "aiModelVersion": "v1.0"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Risk score recorded successfully",
  "data": {
    "assetId": "ASSET_1729...",
    "valuation": 850000,
    "riskScore": 0.12,
    "aiModelVersion": "v1.0",
    "hash": "def456...",  // 👈 SHA-256 Hash
    "timestamp": "2025-10-18T..."
  }
}
```

**What Happened:**
- ✅ Valuation and risk score stored in MongoDB
- ✅ SHA-256 hash generated for data integrity
- ✅ Risk score event logged on HCS blockchain
- ✅ Timestamp recorded for audit purposes

**Postman:**
- Folder: `7. AI Risk Scoring`
- Request: `Record Risk Score`
- Request: `Get Latest Risk Score`
- Request: `Get Risk Score History`

---

## 🔍 Step 9: Audit Trail & Compliance

Regulator views complete immutable history from blockchain.

### 9.1 Get Asset History from Blockchain (HCS)

**cURL Command:**
```bash
curl -X GET http://localhost:3000/api/audit/asset/ASSET_1729... \
  -H "x-api-key: YOUR_REGULATOR_API_KEY"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "assetId": "ASSET_1729...",
    "hcsTopicId": "0.0.XXXXX",
    "eventCount": 4,
    "events": [
      {
        "sequenceNumber": "1",
        "consensusTimestamp": "2025-10-18T...",
        "message": {
          "type": "ASSET_REGISTERED",
          "assetId": "ASSET_1729...",
          "docHash": "abc123...",
          "owner": "USER_1729...",
          "totalFractions": 1000,
          "timestamp": "2025-10-18T..."
        }
      },
      {
        "sequenceNumber": "2",
        "consensusTimestamp": "2025-10-18T...",
        "message": {
          "type": "FRACTIONS_ISSUED",
          "assetId": "ASSET_1729...",
          "tokenId": "0.0.XXXXX",
          "totalFractions": 1000,
          "owner": "USER_1729...",
          "timestamp": "2025-10-18T..."
        }
      },
      {
        "sequenceNumber": "3",
        "consensusTimestamp": "2025-10-18T...",
        "message": {
          "type": "TRANSFER_EXECUTED",
          "transferId": "TRANSFER_1729...",
          "assetId": "ASSET_1729...",
          "from": "USER_1729...",
          "to": "USER_1729...",
          "fractions": 100,
          "txHash": "0.0.7092377@...",
          "timestamp": "2025-10-18T..."
        }
      },
      {
        "sequenceNumber": "4",
        "consensusTimestamp": "2025-10-18T...",
        "message": {
          "type": "RISK_SCORE_RECORDED",
          "assetId": "ASSET_1729...",
          "valuation": 850000,
          "riskScore": 0.12,
          "hash": "def456...",
          "aiModelVersion": "v1.0",
          "timestamp": "2025-10-18T..."
        }
      }
    ]
  }
}
```

**What This Shows:**
- ✅ Complete immutable history from Hedera blockchain
- ✅ All events with consensus timestamps
- ✅ Chronological order of all asset activities
- ✅ Tamper-proof audit trail for regulators

### 9.2 Get All System Transfers

**cURL Command:**
```bash
curl -X GET http://localhost:3000/api/audit/transfers \
  -H "x-api-key: YOUR_REGULATOR_API_KEY"
```

### 9.3 Get System Statistics

**cURL Command:**
```bash
curl -X GET http://localhost:3000/api/audit/stats \
  -H "x-api-key: YOUR_REGULATOR_API_KEY"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "assets": {
      "total": 1,
      "active": 1
    },
    "transfers": {
      "total": 1,
      "pending": 0,
      "executed": 1
    }
  }
}
```

**Postman:**
- Folder: `8. Audit & Compliance`
- Request: `Get Asset History (Blockchain)`
- Request: `Get All Transfers (Regulator)`
- Request: `Get System Statistics`

---

## 💰 Step 10: Balance & Portfolio Verification

Check final balances and portfolios.

### 10.1 Get Owner Profile

**cURL Command:**
```bash
curl -X GET http://localhost:3000/api/users/profile \
  -H "x-api-key: YOUR_OWNER_API_KEY"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "userId": "USER_1729...",
    "name": "John Owner",
    "email": "owner@realestate.com",
    "role": "Owner",
    "kycVerified": true,
    "hederaAccountId": "0.0.7092377",
    "ownedAssets": 1,
    "assets": [
      {
        "assetId": "ASSET_1729...",
        "type": "House",
        "totalFractions": 1000,
        "htsTokenId": "0.0.XXXXX",
        "status": "Issued"
      }
    ]
  }
}
```

### 10.2 Get Investor Profile

**cURL Command:**
```bash
curl -X GET http://localhost:3000/api/users/profile \
  -H "x-api-key: YOUR_INVESTOR_API_KEY"
```

### 10.3 Get Owner's Balance

**cURL Command:**
```bash
curl -X GET "http://localhost:3000/api/fractions/balance?assetId=ASSET_1729..." \
  -H "x-api-key: YOUR_OWNER_API_KEY"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "assetId": "ASSET_1729...",
    "userId": "USER_1729...",
    "balance": 1000,
    "tokenId": "0.0.XXXXX"
  }
}
```

**Postman:**
- Folder: `9. User Profiles`
- Request: `Get Owner Profile`
- Request: `Get Investor Profile`
- Request: `List All Users (Regulator)`

---

## ✅ Success Criteria Checklist

After completing the workflow, verify:

- [ ] **Users Created**: 5 users with different roles
- [ ] **KYC Verified**: Owner and Investor verified
- [ ] **Asset Registered**: Property on blockchain with HCS topic
- [ ] **Fractions Issued**: HTS token created on Hedera
- [ ] **Transfer Requested**: Transfer request created (Pending)
- [ ] **Bank Approved**: First approval recorded
- [ ] **Notary Approved**: Second approval recorded
- [ ] **Transfer Executed**: Auto-executed on Hedera blockchain
- [ ] **Risk Score Recorded**: AI valuation stored on HCS
- [ ] **Audit Trail Visible**: Complete history accessible to Regulator
- [ ] **All Events on HCS**: 4 events logged on blockchain

---

## 🎬 Quick Demo Script (2 Minutes)

For hackathon/presentation demos:

1. **Show health check** (5s): `curl http://localhost:3000/api/health`
2. **Create 5 users** (20s): Run Folder 1 in Postman
3. **Register property** (15s): Show HCS topic created
4. **Issue 1000 fractions** (15s): Show HTS token ID
5. **Request transfer** (10s): 100 fractions, pending status
6. **Bank approves** (10s): Still pending
7. **Notary approves** (15s): **Auto-executes!** Show transaction hash
8. **Record AI risk** (10s): Show hash on blockchain
9. **Show audit trail** (20s): All 4 events visible from HCS

**Total**: 2 minutes

---

## 🐛 Troubleshooting

### "API key is required"
- Make sure to include `-H "x-api-key: YOUR_API_KEY"` in requests
- Use the correct API key for the role

### "KYC verification required"
- Run the KYC verification endpoints first
- Only Owner and Investor need KYC for this workflow

### "Only the asset owner can issue fractions"
- Use the Owner's API key, not Investor's

### "Transfer is already executed"
- Create a new transfer request if you want to test again
- Each transfer can only be approved once

### Transfer doesn't execute after approvals
- Verify BOTH Bank and Notary have approved
- Check transfer status: `GET /api/transfers/:id`

### HCS messages not appearing
- HCS message retrieval can take a few seconds
- Messages are immutable once written
- Check Hedera testnet status if delayed

---

## 📊 Test Results Summary

After completing the workflow, you should have:

| Item | Count | Details |
|------|-------|---------|
| **Users** | 5 | Owner, Bank, Notary, Investor, Regulator |
| **Assets** | 1 | House with 1000 fractions |
| **HTS Tokens** | 1 | Fungible token on Hedera |
| **HCS Topics** | 1 | Audit log for asset |
| **Transfers** | 1 | Executed (100 fractions) |
| **Approvals** | 2 | Bank + Notary |
| **Risk Scores** | 1 | Valuation + risk assessment |
| **HCS Events** | 4 | Registration, Issuance, Transfer, Risk Score |

---

## 🎉 Congratulations!

You've successfully tested the complete Real Estate Tokenization Platform!

**What You've Demonstrated:**
- ✅ Real blockchain integration (Hedera testnet)
- ✅ Multi-party approval workflow
- ✅ Immutable audit trails
- ✅ Role-based access control
- ✅ KYC requirements
- ✅ AI integration readiness
- ✅ Regulatory compliance features

**Your platform is production-ready and hackathon-ready!** 🚀

