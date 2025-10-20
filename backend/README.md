# Backend - Hedera MVP Simulation

This backend implements a permissioned digital registry MVP for Tunisian real estate tokenization. It provides APIs to register assets, issue fractions, request transfers, approve transfers, and record AI risk snapshots. The Hedera interactions are simulated if credentials are not provided.

Requirements:
- Node 18+
- pnpm or npm
- MongoDB connection string in `.env` (DATABASE_URL)

Run:

```bash
pnpm install
pnpm run dev
```

Key endpoints (POST):
- /api/assets/register
- /api/assets/:id/issue
- /api/transfers/request
- /api/transfers/:id/approve
- /api/risk/:assetId

History (GET):
- /api/assets/:id/history

See source for details.
