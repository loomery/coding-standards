import type { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { createWalletService } from './walletService';

const CAP = 200_000_000n;

const defaultWeights: Record<string, number> = {
  IT: 1.2,
  DE: 1.0,
  NG: 2.0,
};

interface WalletBody {
  country: string,
  name: string,
}

interface TransactionBody {
  id: string,
  amount: string,
  from: string,
  to: string
}

export function buildApp(app: FastifyInstance) {
  app.register(cors, {
    origin: true,
    methods: ['GET', 'POST', 'DELETE', 'PUT', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  const svc = createWalletService({ cap: CAP, countryWeight: defaultWeights });

  app.get('/health', async () => ({ status: 'ok' }));

  app.post('/wallets', async (req, reply) => {
    const { country, name } = req.body as WalletBody ?? {};
    if (!country) return reply.code(400).send({ error: 'country required' });
    const w = svc.createWallet({ country, name: name ?? 'Wallet' });
    return reply.code(201).send({ ...w, balance: w.balance.toString() });
  });

  app.get('/wallets/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const w = svc.getWallet(id);
    if (!w) return reply.code(404).send({ error: 'not found' });
    return { ...w, balance: w.balance.toString() };
  });

  app.get('/wallets', async () => {
    const list = svc.listWallets().map(w => ({ ...w, balance: w.balance.toString() }));
    return { wallets: list };
  });

  app.delete('/wallets/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = svc.deleteWallet(id);
    if (!ok) return reply.code(404).send({ error: 'not found' });
    return reply.code(204).send();
  });

  app.post('/wallets/:id/deposit', async (req, reply) => {
    const { id } = req.params as { id: string };
    const { amount } = req.body as TransactionBody ?? {};
    if (amount === undefined || amount === null) {
      return reply.code(400).send({ error: 'amount required' });
    }
    const a = BigInt(amount);
    try {
      svc.deposit({ walletId: id, amount: a });
    } catch (e) {
      return reply.code(404).send({ error: 'wallet not found' });
    }
    const w = svc.getWallet(id)!;
    return { id: w.id, balance: w.balance.toString() };
  });

  app.post('/transfers', async (req, reply) => {
    const { from, to, amount } = req.body as TransactionBody ?? {};
    if (!to || amount === undefined || amount === null) {
      return reply.code(400).send({ error: 'to and amount required' });
    }
    try {
      // Togli l'amount mandato dal wallet mandante soldi
      const fromWallet = svc.getWallet(from);
      if (!fromWallet) throw new Error('wallet not found');
      const amt = BigInt(amount);
      if (fromWallet.balance < amt) return reply.code(400).send({ error: 'insufficient funds' });
      fromWallet.balance -= amt;
      svc.transfer({ toWalletId: to, amount: amt });
    } catch (e) {
      return reply.code(404).send({ error: 'wallet not found' });
    }
    return { ok: true };
  });

  app.get('/stats', async () => {
    const s = svc.getStats();
    const byCountry = Object.fromEntries(Object.entries(s.byCountry).map(([k, v]) => [k, v.toString()]));
    return { totalOverflow: s.totalOverflow.toString(), byCountry };
  });

  return app;
}
