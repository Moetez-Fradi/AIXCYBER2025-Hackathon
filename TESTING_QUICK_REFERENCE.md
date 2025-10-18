# Testing Quick Reference Card

Quick commands and tips for testing your Real Estate Tokenization Platform.

## 🚀 Three Ways to Test

### 1. Automated Script (Easiest!)
```bash
cd /home/skego/Downloads/ESPRIT
./test-workflow.sh
```
**Runs complete workflow automatically in ~30 seconds**

### 2. Postman Collection (Visual)
- Import: `postman/Real-Estate-Tokenization.postman_collection.json`
- Run folders 0-9 in sequence
- API keys auto-save as you go

### 3. Manual cURL Commands
See `TESTING_WORKFLOW.md` for detailed step-by-step commands

---

## 📋 Quick Test Commands

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Create Owner
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Owner","email":"owner@test.com","role":"Owner","hederaAccountId":"0.0.7092377"}'
```

### Register Asset (Need API Key)
```bash
curl -X POST http://localhost:3000/api/assets/register \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_OWNER_API_KEY" \
  -d '{"type":"House","description":"Test Property","location":"NYC","totalFractions":1000,"documentContent":"Test Doc"}'
```

### Issue Fractions (Need API Key & Asset ID)
```bash
curl -X POST http://localhost:3000/api/fractions/issue \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_OWNER_API_KEY" \
  -d '{"assetId":"ASSET_XXX"}'
```

---

## 🎯 Testing Checklist

Use this checklist to verify all features:

- [ ] Server health check responds
- [ ] Create 5 users (all roles)
- [ ] Users receive unique API keys
- [ ] KYC verification works
- [ ] Asset registration creates HCS topic
- [ ] Fraction issuance creates HTS token
- [ ] Transfer request creates pending transfer
- [ ] Bank approval is recorded
- [ ] Notary approval triggers auto-execution
- [ ] Transfer executes on Hedera
- [ ] Risk score records with hash
- [ ] Audit trail shows all events
- [ ] Regulator can view all data

---

## 🔑 Important Values to Track

During testing, you'll need to save these:

| Variable | Get From | Use For |
|----------|----------|---------|
| `OWNER_API_KEY` | User registration response | Authenticating Owner requests |
| `BANK_API_KEY` | User registration response | Approving transfers |
| `NOTARY_API_KEY` | User registration response | Approving transfers |
| `INVESTOR_API_KEY` | User registration response | Investor operations |
| `REGULATOR_API_KEY` | User registration response | Viewing audit trails |
| `OWNER_USER_ID` | User registration response | KYC verification |
| `INVESTOR_USER_ID` | User registration response | Transfer recipient |
| `ASSET_ID` | Asset registration response | All asset operations |
| `HTS_TOKEN_ID` | Fraction issuance response | Verifying on Hedera |
| `TRANSFER_ID` | Transfer request response | Approving transfers |
| `HCS_TOPIC_ID` | Asset registration response | Audit trail queries |

---

## 🐛 Common Issues & Fixes

### "API key is required"
**Fix:** Add `-H "x-api-key: YOUR_KEY"` to request

### "KYC verification required"
**Fix:** Run KYC verification endpoint first

### "Only the asset owner can issue fractions"
**Fix:** Use Owner's API key, not another role

### Transfer doesn't execute
**Fix:** Both Bank AND Notary must approve

### Hedera operations slow
**Note:** Testnet can be slow, wait 3-5 seconds

---

## 📊 Expected Results

After complete workflow:

| Metric | Value |
|--------|-------|
| Users Created | 5 |
| Assets Registered | 1 |
| HTS Tokens | 1 (1000 supply) |
| Transfers Executed | 1 (100 fractions) |
| Risk Scores | 1 |
| HCS Events | 4 (register, issue, transfer, risk) |

---

## 🎬 Demo Script (90 seconds)

**For presentations:**

1. **Health check** (5s): Show server is running
2. **Create users** (15s): Run automated script or Postman folder
3. **Register asset** (10s): Show HCS topic ID
4. **Issue fractions** (10s): Show HTS token ID
5. **Transfer flow** (20s): Request → Bank → Notary → Execute
6. **Risk score** (10s): Show blockchain hash
7. **Audit trail** (15s): Show 4 events on HCS
8. **Summary** (5s): Highlight features

---

## 🔗 Useful Links

- **Hedera Testnet Explorer**: https://hashscan.io/testnet
- **View Token**: https://hashscan.io/testnet/token/[TOKEN_ID]
- **View Transaction**: https://hashscan.io/testnet/transaction/[TX_HASH]
- **Hedera Status**: https://status.hedera.com

---

## 💡 Pro Tips

1. **Save API Keys**: Write them down as you create users
2. **Test in Order**: Follow the workflow sequence (can't transfer before issuing)
3. **Wait for Hedera**: Blockchain operations take 2-5 seconds
4. **Check HCS**: Audit events may take a few seconds to appear
5. **Use Postman**: Auto-saves all variables for you

---

## 🆘 Quick Help

**Server not responding?**
```bash
curl http://localhost:3000/api/health
```

**Restart server:**
```bash
cd /home/skego/Downloads/ESPRIT
npm start
```

**Run automated tests:**
```bash
./test-workflow.sh
```

**Check logs:**
```bash
npm run dev  # Shows detailed logs
```

---

## ✅ Success Indicators

You know it's working when you see:

- ✅ Health check returns success: true
- ✅ Users get unique 64-character API keys
- ✅ Asset gets HCS topic ID (0.0.XXXXX)
- ✅ Fractions get HTS token ID (0.0.XXXXX)
- ✅ Transfer shows "Executed" status
- ✅ Transaction hash returned (0.0.XXXXX@...)
- ✅ Audit trail shows 4+ events
- ✅ All blockchain IDs visible on Hedera explorer

---

**Happy Testing! 🚀**

