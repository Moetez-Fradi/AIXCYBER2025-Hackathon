# Postman Testing Guide

Complete guide to testing the platform using Postman.

## 📥 Import Collection

1. Open Postman
2. Click **Import** button (top left)
3. Select file: `postman/Real-Estate-Tokenization.postman_collection.json`
4. Click **Import**

The collection will appear in your left sidebar with 10 folders (0-9).

---

## 🎯 Testing Strategy

### Option 1: Complete Workflow (Recommended)
Run folders **0 through 9 in sequence**. Variables auto-save as you go.

### Option 2: Individual Testing
Test specific features using any folder independently (requires manual variable setup).

---

## 📋 Step-by-Step Testing

### Folder 0: Health Check

**Purpose:** Verify server is running

**Requests:**
- `API Health Check`

**What to Check:**
- ✅ Status: 200 OK
- ✅ Response: `"success": true`

---

### Folder 1: User Registration

**Purpose:** Create 5 users with different roles

**Requests:**
1. `Create Owner User`
2. `Create Bank User`
3. `Create Notary User`
4. `Create Investor User`
5. `Create Regulator User`

**Auto-saved Variables:**
- `owner_api_key`
- `bank_api_key`
- `notary_api_key`
- `investor_api_key`
- `regulator_api_key`
- `owner_user_id`
- `investor_user_id`

**What to Check:**
- ✅ Each request returns status 201
- ✅ Each user has unique `userId`
- ✅ Each user has unique 64-character `apiKey`
- ✅ API keys automatically saved to collection variables
- ✅ `kycVerified` is `false` initially

**Tip:** Check collection variables (click the collection → Variables tab) to see saved API keys

---

### Folder 2: KYC Verification

**Purpose:** Verify users for transactions

**Requests:**
1. `Verify Owner KYC`
2. `Verify Investor KYC`

**What to Check:**
- ✅ Status: 200 OK
- ✅ `kycVerified` changes to `true`

**Note:** Only Owner and Investor need KYC for this demo workflow

---

### Folder 3: Asset Registration

**Purpose:** Register property on blockchain

**Requests:**
1. `Register Property`
2. `Get Asset Details`
3. `List All Assets`

**Auto-saved Variables:**
- `asset_id`

**What to Check:**
- ✅ Status: 201 Created
- ✅ `docHash` generated (64-character hex)
- ✅ `hcsTopicId` created (format: `0.0.XXXXX`)
- ✅ `status` is "Registered"
- ✅ Asset ID saved automatically

**Key Response Fields:**
```json
{
  "assetId": "ASSET_1729...",
  "docHash": "abc123...",
  "hcsTopicId": "0.0.XXXXX",  // 👈 HCS Topic on Hedera!
  "status": "Registered"
}
```

---

### Folder 4: Fraction Issuance

**Purpose:** Create HTS token for property fractions

**Requests:**
1. `Issue Fractions (HTS Token)`
2. `Get Owner Balance`

**Auto-saved Variables:**
- `token_id`

**What to Check:**
- ✅ Status: 201 Created
- ✅ `htsTokenId` returned (format: `0.0.XXXXX`)
- ✅ `totalFractions` matches request (1000)
- ✅ `status` changed to "Issued"
- ✅ Owner balance is 1000 fractions

**Key Response Fields:**
```json
{
  "htsTokenId": "0.0.XXXXX",  // 👈 Token on Hedera!
  "totalFractions": 1000,
  "status": "Issued"
}
```

**Verify on Hedera:**
Copy the `htsTokenId` and visit:
`https://hashscan.io/testnet/token/[TOKEN_ID]`

---

### Folder 5: Transfer Request

**Purpose:** Create transfer request for fractions

**Requests:**
1. `Request Transfer (Investor)`
2. `Get Transfer Status`

**Auto-saved Variables:**
- `transfer_id`

**What to Check:**
- ✅ Status: 201 Created
- ✅ `transferId` generated
- ✅ `status` is "Pending"
- ✅ Both approvals are `false`

**Key Response Fields:**
```json
{
  "transferId": "TRANSFER_1729...",
  "status": "Pending",
  "approvals": {
    "bank": false,
    "notary": false
  }
}
```

---

### Folder 6: Transfer Approvals

**Purpose:** Multi-party approval and auto-execution

**Requests:**
1. `Bank Approves Transfer`
2. `Notary Approves Transfer (Auto-Execute)`
3. `Verify Transfer Executed`

**After Bank Approval:**
- ✅ `approvals.bank` is `true`
- ✅ `approvals.notary` is still `false`
- ✅ `status` still "Pending"

**After Notary Approval:**
- ✅ `approvals.notary` is `true`
- ✅ `status` changed to "Executed" 🎉
- ✅ `txHash` returned (transaction on Hedera!)

**Key Response Fields:**
```json
{
  "status": "Executed",
  "approvals": {
    "bank": true,
    "notary": true
  },
  "txHash": "0.0.7092377@1729..."  // 👈 Hedera Transaction!
}
```

**Verify on Hedera:**
Check the transaction: `https://hashscan.io/testnet/transaction/[TX_HASH]`

---

### Folder 7: AI Risk Scoring

**Purpose:** Record AI-generated valuation and risk

**Requests:**
1. `Record Risk Score`
2. `Get Latest Risk Score`
3. `Get Risk Score History`

**What to Check:**
- ✅ Status: 201 Created
- ✅ `valuation` stored (850000)
- ✅ `riskScore` stored (0.12)
- ✅ `hash` generated (SHA-256)
- ✅ Timestamp recorded

**Key Response Fields:**
```json
{
  "valuation": 850000,
  "riskScore": 0.12,
  "hash": "def456...",  // 👈 Data integrity hash
  "aiModelVersion": "v1.0"
}
```

---

### Folder 8: Audit & Compliance

**Purpose:** Regulator views blockchain history

**Requests:**
1. `Get Asset History (Blockchain)`
2. `Get All Transfers (Regulator)`
3. `Get System Statistics`

**What to Check:**
- ✅ Asset history shows 4 events:
  1. `ASSET_REGISTERED`
  2. `FRACTIONS_ISSUED`
  3. `TRANSFER_EXECUTED`
  4. `RISK_SCORE_RECORDED`
- ✅ Each event has `consensusTimestamp`
- ✅ All events immutable on Hedera HCS
- ✅ System stats show correct counts

**Key Response:**
```json
{
  "eventCount": 4,
  "events": [
    {
      "sequenceNumber": "1",
      "consensusTimestamp": "2025-10-18T...",
      "message": {
        "type": "ASSET_REGISTERED",
        ...
      }
    },
    ...
  ]
}
```

---

### Folder 9: User Profiles

**Purpose:** View user portfolios and balances

**Requests:**
1. `Get Owner Profile`
2. `Get Investor Profile`
3. `List All Users (Regulator)`

**What to Check:**
- ✅ Owner profile shows owned assets
- ✅ User details match registration
- ✅ Regulator can see all users
- ✅ Balance reflects transfers

---

## 🎨 Postman Tips

### View Saved Variables
1. Click collection name
2. Go to **Variables** tab
3. See all auto-saved API keys and IDs

### Run Entire Collection
1. Click collection name
2. Click **Run** button
3. Select all folders
4. Click **Run Real Estate Tokenization Platform**

### Test Individual Endpoints
- Use saved variables: `{{owner_api_key}}`, `{{asset_id}}`, etc.
- Variables persist across requests
- Edit variables manually if needed

### Debug Requests
- Click request
- Go to **Headers** tab to see `x-api-key`
- Go to **Body** tab to see request payload
- Check **Console** (bottom) for detailed logs

---

## ✅ Success Checklist

After running all folders:

- [ ] All requests return 2xx status codes
- [ ] 5 users created with unique API keys
- [ ] Asset registered with HCS topic ID
- [ ] HTS token created on Hedera
- [ ] Transfer executed on blockchain
- [ ] Transaction hash received
- [ ] Risk score recorded with hash
- [ ] 4 events visible in audit trail
- [ ] Balances reflect transfer
- [ ] All blockchain IDs valid on Hedera explorer

---

## 🐛 Troubleshooting

### 401 Unauthorized
**Issue:** API key not set or wrong
**Fix:** Check Variables tab, re-run user registration if needed

### 403 Forbidden
**Issue:** Wrong role for operation
**Fix:** Use correct API key (Owner for registration, Bank/Notary for approvals)

### 400 Bad Request - KYC Required
**Issue:** User not KYC verified
**Fix:** Run Folder 2 (KYC Verification)

### Variables Not Saving
**Issue:** Test scripts not running
**Fix:** Collection imported correctly? Check Tests tab in requests

### Hedera Operations Slow
**Note:** Testnet can take 3-5 seconds for blockchain operations

---

## 🎬 Demo Mode

For presentations, run folders in this order for best visual impact:

1. **Folder 0** → Show system is live
2. **Folders 1-2** → Setup (can run quickly)
3. **Folder 3** → Highlight HCS topic creation
4. **Folder 4** → Highlight HTS token creation
5. **Folders 5-6** → Emphasize multi-party approval workflow
6. **Folder 7** → Show AI integration
7. **Folder 8** → **Star of the show!** Complete blockchain history

**Total demo time:** 2-3 minutes

---

## 🎉 You're Ready!

Your Postman collection is the easiest way to test the entire platform. All variables auto-save, making it perfect for:

- ✅ Development testing
- ✅ Feature demonstrations
- ✅ Hackathon presentations
- ✅ Client demos
- ✅ Integration testing

**Happy testing!** 🚀

