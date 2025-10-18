# Manual Testing Guide - Copy & Paste Commands

Follow this guide to test the complete platform step-by-step. Copy and paste each command into your terminal.

## Prerequisites

- Server running at http://localhost:3000
- Terminal open in project directory

---

## Step 1: Health Check ✅

```bash
curl -s http://localhost:3000/api/health | python3 -m json.tool
```

**Expected:** `"success": true`

---

## Step 2: Create Users 👥

### Create Owner
```bash
curl -s -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Owner",
    "email": "testowner@realestate.com",
    "role": "Owner",
    "hederaAccountId": "0.0.7092377"
  }' | python3 -m json.tool
```

**📝 Copy the `apiKey` and `userId` from the response!**

Set as environment variable (replace with actual key):
```bash
export OWNER_API_KEY="your_api_key_here"
export OWNER_USER_ID="your_user_id_here"
```

### Create Bank
```bash
curl -s -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Bank",
    "email": "testbank@financial.com",
    "role": "Bank",
    "hederaAccountId": "0.0.7092377"
  }' | python3 -m json.tool
```

**📝 Copy the `apiKey`:**
```bash
export BANK_API_KEY="your_api_key_here"
```

### Create Notary
```bash
curl -s -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Notary",
    "email": "testnotary@legal.com",
    "role": "Notary",
    "hederaAccountId": "0.0.7092377"
  }' | python3 -m json.tool
```

**📝 Copy the `apiKey`:**
```bash
export NOTARY_API_KEY="your_api_key_here"
```

### Create Investor
```bash
curl -s -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Investor",
    "email": "testinvestor@wealth.com",
    "role": "Investor",
    "hederaAccountId": "0.0.7092377"
  }' | python3 -m json.tool
```

**📝 Copy the `apiKey` and `userId`:**
```bash
export INVESTOR_API_KEY="your_api_key_here"
export INVESTOR_USER_ID="your_user_id_here"
```

### Create Regulator
```bash
curl -s -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Regulator",
    "email": "testregulator@gov.com",
    "role": "Regulator",
    "hederaAccountId": "0.0.7092377"
  }' | python3 -m json.tool
```

**📝 Copy the `apiKey`:**
```bash
export REGULATOR_API_KEY="your_api_key_here"
```

---

## Step 3: KYC Verification ✅

### Verify Owner
```bash
curl -s -X POST http://localhost:3000/api/users/kyc-verify \
  -H "Content-Type: application/json" \
  -d "{\"userId\": \"$OWNER_USER_ID\"}" | python3 -m json.tool
```

### Verify Investor
```bash
curl -s -X POST http://localhost:3000/api/users/kyc-verify \
  -H "Content-Type: application/json" \
  -d "{\"userId\": \"$INVESTOR_USER_ID\"}" | python3 -m json.tool
```

---

## Step 4: Register Asset 🏠

```bash
curl -s -X POST http://localhost:3000/api/assets/register \
  -H "Content-Type: application/json" \
  -H "x-api-key: $OWNER_API_KEY" \
  -d '{
    "type": "House",
    "description": "Luxury 3-bedroom villa in downtown area",
    "location": "123 Main Street, New York, NY",
    "totalFractions": 1000,
    "documentContent": "Property deed and legal documents"
  }' | python3 -m json.tool
```

**📝 Copy the `assetId` and `hcsTopicId`:**
```bash
export ASSET_ID="your_asset_id_here"
export HCS_TOPIC_ID="your_topic_id_here"
```

---

## Step 5: Issue Fractions 🪙

```bash
curl -s -X POST http://localhost:3000/api/fractions/issue \
  -H "Content-Type: application/json" \
  -H "x-api-key: $OWNER_API_KEY" \
  -d "{\"assetId\": \"$ASSET_ID\"}" | python3 -m json.tool
```

**📝 Copy the `htsTokenId`:**
```bash
export HTS_TOKEN_ID="your_token_id_here"
```

**View on Hedera:**
```bash
echo "https://hashscan.io/testnet/token/$HTS_TOKEN_ID"
```

---

## Step 6: Request Transfer 📝

```bash
curl -s -X POST http://localhost:3000/api/transfers/request \
  -H "Content-Type: application/json" \
  -H "x-api-key: $OWNER_API_KEY" \
  -d "{
    \"assetId\": \"$ASSET_ID\",
    \"to\": \"$INVESTOR_USER_ID\",
    \"fractions\": 100
  }" | python3 -m json.tool
```

**📝 Copy the `transferId`:**
```bash
export TRANSFER_ID="your_transfer_id_here"
```

---

## Step 7: Bank Approval ✅

```bash
curl -s -X POST "http://localhost:3000/api/transfers/$TRANSFER_ID/approve" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $BANK_API_KEY" \
  -d '{
    "approved": true,
    "comments": "Financial verification complete"
  }' | python3 -m json.tool
```

**Expected:** Status still "Pending"

---

## Step 8: Notary Approval (Auto-Execute!) ✅🚀

```bash
curl -s -X POST "http://localhost:3000/api/transfers/$TRANSFER_ID/approve" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $NOTARY_API_KEY" \
  -d '{
    "approved": true,
    "comments": "Legal verification complete"
  }' | python3 -m json.tool
```

**Expected:** 
- Status: "Executed"
- `txHash` returned
- Transfer executed on Hedera!

---

## Step 9: Record Risk Score 📊

```bash
curl -s -X POST http://localhost:3000/api/risk/record \
  -H "Content-Type: application/json" \
  -H "x-api-key: $OWNER_API_KEY" \
  -d "{
    \"assetId\": \"$ASSET_ID\",
    \"valuation\": 850000,
    \"riskScore\": 0.12,
    \"aiModelVersion\": \"v1.0\"
  }" | python3 -m json.tool
```

---

## Step 10: View Audit Trail 🔍

### Get Asset History (Blockchain)
```bash
curl -s -X GET "http://localhost:3000/api/audit/asset/$ASSET_ID" \
  -H "x-api-key: $REGULATOR_API_KEY" | python3 -m json.tool
```

**Expected:** 4 events (register, issue, transfer, risk score)

### Get All Transfers
```bash
curl -s -X GET http://localhost:3000/api/audit/transfers \
  -H "x-api-key: $REGULATOR_API_KEY" | python3 -m json.tool
```

### Get System Stats
```bash
curl -s -X GET http://localhost:3000/api/audit/stats \
  -H "x-api-key: $REGULATOR_API_KEY" | python3 -m json.tool
```

---

## Step 11: Check Profiles 👤

### Owner Profile
```bash
curl -s -X GET http://localhost:3000/api/users/profile \
  -H "x-api-key: $OWNER_API_KEY" | python3 -m json.tool
```

### Investor Profile
```bash
curl -s -X GET http://localhost:3000/api/users/profile \
  -H "x-api-key: $INVESTOR_API_KEY" | python3 -m json.tool
```

### Get Balance
```bash
curl -s -X GET "http://localhost:3000/api/fractions/balance?assetId=$ASSET_ID" \
  -H "x-api-key: $OWNER_API_KEY" | python3 -m json.tool
```

---

## ✅ Success Checklist

After completing all steps, verify:

- [ ] Health check returns success
- [ ] 5 users created with API keys
- [ ] 2 users KYC verified
- [ ] 1 asset registered with HCS topic
- [ ] 1 HTS token created (1000 supply)
- [ ] 1 transfer executed on Hedera
- [ ] 1 risk score recorded
- [ ] 4 events visible in audit trail

---

## 🎉 Complete!

You've successfully tested the entire platform! All features are working:
- ✅ User management with roles
- ✅ KYC verification
- ✅ Asset registration on blockchain
- ✅ HTS token creation
- ✅ Multi-party approval workflow
- ✅ Automatic execution on Hedera
- ✅ AI risk scoring
- ✅ Immutable audit trails

**Your platform is production-ready!** 🚀

