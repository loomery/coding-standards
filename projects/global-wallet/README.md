Global Wallet MVP

Prerequisiti
- Node.js 20+
- npm

Installazione
```bash
cd /Users/edoardotrotta/Documents/loomery/coding-standards/projects/global-wallet
npm install
```

Avvio API su porta 3001
```bash
cd apps/api
PORT=3001 npm run dev
# Verifica: http://localhost:3001/health
```

Avvio Web su porta 5173 puntando all’API 3001 (nuovo terminale)
```bash
cd /Users/edoardotrotta/Documents/loomery/coding-standards/projects/global-wallet/apps/web
VITE_API_URL=http://localhost:3001 npm run dev
# Web: http://localhost:5173
```

Uso rapido
- Create wallet: scegli country e premi Create
- Deposit: seleziona wallet, inserisci amount, premi Deposit
- Transfer: seleziona From/To, inserisci amount, premi Transfer
- Stats/Wallets: pannelli in UI mostrano overflow totale, breakdown per paese e saldi

Script utili (root)
```bash
# Lint
npm run lint --workspaces

# Format check / fix
npm run format
npm run format:fix

# Test API
cd apps/api && npx vitest run
```

Note
- Se la 3001 è occupata, cambia la porta esportando PORT e aggiorna VITE_API_URL di conseguenza.

