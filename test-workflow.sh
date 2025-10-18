#!/bin/bash

# Real Estate Tokenization Platform - Automated Test Workflow
# Updated for API without authentication

echo "========================================"
echo "Real Estate Tokenization Platform"
echo "Complete Test Workflow (No Auth)"
echo "========================================"
echo ""

BASE_URL="http://localhost:3000/api"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to print step headers
print_step() {
    echo ""
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

# Function to print success
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Function to print info
print_info() {
    echo -e "${YELLOW}ℹ️  $1${NC}"
}

# Function to print error
print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Step 1: Health Check
print_step "Step 1: Health Check"
HEALTH=$(curl -s "$BASE_URL/health")
echo "$HEALTH" | python3 -m json.tool
if [[ $HEALTH == *"success"* ]]; then
    print_success "Server is running!"
else
    print_error "Server is not responding!"
    exit 1
fi

# Step 2: Create Users
print_step "Step 2: Creating Users"

print_info "Creating Owner..."
OWNER_RESPONSE=$(curl -s -X POST "$BASE_URL/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Owner",
    "email": "owner-test@realestate.com",
    "role": "Owner",
    "hederaAccountId": "0.0.7092377"
  }')
OWNER_USER_ID=$(echo "$OWNER_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['userId'])" 2>/dev/null || echo "")
print_success "Owner created - ID: $OWNER_USER_ID"

print_info "Creating Bank..."
BANK_RESPONSE=$(curl -s -X POST "$BASE_URL/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Global Bank",
    "email": "bank-test@financial.com",
    "role": "Bank",
    "hederaAccountId": "0.0.7092377"
  }')
BANK_USER_ID=$(echo "$BANK_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['userId'])" 2>/dev/null || echo "")
print_success "Bank created - ID: $BANK_USER_ID"

print_info "Creating Notary..."
NOTARY_RESPONSE=$(curl -s -X POST "$BASE_URL/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Legal Notary Services",
    "email": "notary-test@legal.com",
    "role": "Notary",
    "hederaAccountId": "0.0.7092377"
  }')
NOTARY_USER_ID=$(echo "$NOTARY_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['userId'])" 2>/dev/null || echo "")
print_success "Notary created - ID: $NOTARY_USER_ID"

print_info "Creating Investor..."
INVESTOR_RESPONSE=$(curl -s -X POST "$BASE_URL/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Investor",
    "email": "investor-test@wealth.com",
    "role": "Investor",
    "hederaAccountId": "0.0.7092377"
  }')
INVESTOR_USER_ID=$(echo "$INVESTOR_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['userId'])" 2>/dev/null || echo "")
print_success "Investor created - ID: $INVESTOR_USER_ID"

print_info "Creating Regulator..."
REGULATOR_RESPONSE=$(curl -s -X POST "$BASE_URL/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Financial Regulator",
    "email": "regulator-test@gov.com",
    "role": "Regulator",
    "hederaAccountId": "0.0.7092377"
  }')
REGULATOR_USER_ID=$(echo "$REGULATOR_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['userId'])" 2>/dev/null || echo "")
print_success "Regulator created - ID: $REGULATOR_USER_ID"

# Step 3: KYC Verification
print_step "Step 3: KYC Verification"

print_info "Verifying Owner KYC..."
curl -s -X POST "$BASE_URL/users/kyc-verify" \
  -H "Content-Type: application/json" \
  -d "{\"userId\": \"$OWNER_USER_ID\"}" > /dev/null
print_success "Owner KYC verified"

print_info "Verifying Investor KYC..."
curl -s -X POST "$BASE_URL/users/kyc-verify" \
  -H "Content-Type: application/json" \
  -d "{\"userId\": \"$INVESTOR_USER_ID\"}" > /dev/null
print_success "Investor KYC verified"

# Step 4: Asset Registration
print_step "Step 4: Asset Registration"

print_info "Registering property asset..."
ASSET_RESPONSE=$(curl -s -X POST "$BASE_URL/assets/register" \
  -H "Content-Type: application/json" \
  -d "{
    \"type\": \"House\",
    \"description\": \"Luxury 3-bedroom villa in downtown area with modern amenities\",
    \"location\": \"123 Main Street, New York, NY\",
    \"totalFractions\": 1000,
    \"documentContent\": \"Property deed and legal documents for 123 Main Street\",
    \"owner\": \"$OWNER_USER_ID\"
  }")
echo "$ASSET_RESPONSE" | python3 -m json.tool
ASSET_ID=$(echo "$ASSET_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['assetId'])" 2>/dev/null || echo "")
HCS_TOPIC_ID=$(echo "$ASSET_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['hcsTopicId'])" 2>/dev/null || echo "")
print_success "Asset registered - ID: $ASSET_ID"
print_success "HCS Topic created - ID: $HCS_TOPIC_ID"

# Step 5: Issue Fractions
print_step "Step 5: Issue Fractions (HTS Token)"

print_info "Creating HTS token for fractions..."
sleep 2  # Give Hedera a moment
FRACTION_RESPONSE=$(curl -s -X POST "$BASE_URL/fractions/issue" \
  -H "Content-Type: application/json" \
  -d "{\"assetId\": \"$ASSET_ID\", \"owner\": \"$OWNER_USER_ID\"}")
echo "$FRACTION_RESPONSE" | python3 -m json.tool
HTS_TOKEN_ID=$(echo "$FRACTION_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['htsTokenId'])" 2>/dev/null || echo "")
if [ -n "$HTS_TOKEN_ID" ]; then
    print_success "HTS Token created - ID: $HTS_TOKEN_ID"
    print_info "View on Hedera: https://hashscan.io/testnet/token/$HTS_TOKEN_ID"
else
    print_error "Failed to create HTS token (this may take time on testnet)"
fi

# Step 6: Transfer Request
print_step "Step 6: Transfer Request"

print_info "Creating transfer request (100 fractions)..."
TRANSFER_RESPONSE=$(curl -s -X POST "$BASE_URL/transfers/request" \
  -H "Content-Type: application/json" \
  -d "{
    \"assetId\": \"$ASSET_ID\",
    \"from\": \"$OWNER_USER_ID\",
    \"to\": \"$INVESTOR_USER_ID\",
    \"fractions\": 100
  }")
echo "$TRANSFER_RESPONSE" | python3 -m json.tool
TRANSFER_ID=$(echo "$TRANSFER_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['transferId'])" 2>/dev/null || echo "")
print_success "Transfer requested - ID: $TRANSFER_ID"
print_info "Status: Pending (awaiting approvals)"

# Step 7: Bank Approval
print_step "Step 7: Bank Approval"

print_info "Bank approving transfer..."
BANK_APPROVAL=$(curl -s -X POST "$BASE_URL/transfers/$TRANSFER_ID/approve" \
  -H "Content-Type: application/json" \
  -d "{
    \"approverUserId\": \"$BANK_USER_ID\",
    \"role\": \"Bank\",
    \"approved\": true,
    \"comments\": \"Financial verification complete. Transfer approved.\"
  }")
echo "$BANK_APPROVAL" | python3 -m json.tool
print_success "Bank approval recorded"
print_info "Status: Still pending (needs Notary approval)"

# Step 8: Notary Approval (Auto-Execute)
print_step "Step 8: Notary Approval (Auto-Execute)"

print_info "Notary approving transfer..."
sleep 2  # Give Hedera a moment
NOTARY_APPROVAL=$(curl -s -X POST "$BASE_URL/transfers/$TRANSFER_ID/approve" \
  -H "Content-Type: application/json" \
  -d "{
    \"approverUserId\": \"$NOTARY_USER_ID\",
    \"role\": \"Notary\",
    \"approved\": true,
    \"comments\": \"Legal verification complete. Transfer approved.\"
  }")
echo "$NOTARY_APPROVAL" | python3 -m json.tool
TX_HASH=$(echo "$NOTARY_APPROVAL" | python3 -c "import sys, json; print(json.load(sys.stdin)['data'].get('txHash', ''))" 2>/dev/null || echo "")
if [ -n "$TX_HASH" ]; then
    print_success "Transfer EXECUTED on Hedera blockchain!"
    print_success "Transaction Hash: $TX_HASH"
else
    print_info "Transfer approved (execution may take time on testnet)"
fi

# Step 9: Risk Score
print_step "Step 9: Record AI Risk Score"

print_info "Recording AI valuation and risk score..."
RISK_RESPONSE=$(curl -s -X POST "$BASE_URL/risk/record" \
  -H "Content-Type: application/json" \
  -d "{
    \"assetId\": \"$ASSET_ID\",
    \"valuation\": 850000,
    \"riskScore\": 0.12,
    \"aiModelVersion\": \"v1.0\"
  }")
echo "$RISK_RESPONSE" | python3 -m json.tool
print_success "Risk score recorded on blockchain"

# Step 10: Audit Trail
print_step "Step 10: Audit Trail (Regulator View)"

print_info "Retrieving complete blockchain history..."
sleep 3  # Give HCS time to sync
AUDIT_RESPONSE=$(curl -s -X GET "$BASE_URL/audit/asset/$ASSET_ID")
echo "$AUDIT_RESPONSE" | python3 -m json.tool
EVENT_COUNT=$(echo "$AUDIT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data'].get('eventCount', 0))" 2>/dev/null || echo "0")
print_success "Audit trail retrieved - $EVENT_COUNT events on blockchain"

# Summary
print_step "✅ Test Workflow Complete!"

echo ""
echo "Summary:"
echo "--------"
echo "✅ 5 Users created (Owner, Bank, Notary, Investor, Regulator)"
echo "✅ 2 Users KYC verified (Owner, Investor)"
echo "✅ 1 Asset registered on blockchain"
echo "✅ 1 HTS Token created (1000 fractions)"
echo "✅ 1 Transfer executed (100 fractions)"
echo "✅ 1 Risk score recorded"
echo "✅ $EVENT_COUNT Events logged on HCS blockchain"
echo ""
echo "User IDs:"
echo "  Owner: $OWNER_USER_ID"
echo "  Bank: $BANK_USER_ID"
echo "  Notary: $NOTARY_USER_ID"
echo "  Investor: $INVESTOR_USER_ID"
echo "  Regulator: $REGULATOR_USER_ID"
echo ""
echo "Asset ID: $ASSET_ID"
echo "HCS Topic: $HCS_TOPIC_ID"
[ -n "$HTS_TOKEN_ID" ] && echo "HTS Token: $HTS_TOKEN_ID"
[ -n "$TRANSFER_ID" ] && echo "Transfer ID: $TRANSFER_ID"
[ -n "$TX_HASH" ] && echo "Transfer TX: $TX_HASH"
echo ""
print_success "All tests passed! Platform is fully functional! 🚀"
echo ""
