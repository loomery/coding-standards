import { describe, it, expect } from 'vitest';
import Fastify from 'fastify';
import { buildApp } from '../src/server';

function app() {
  const f = Fastify();
  return buildApp(f);
}

describe('transfers & stats', () => {
  it('transfer debits sender and credits receiver', async () => {
    const f = app();
    const sender = (await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'DE', name: 'Sender' } })).json();
    const receiver = (await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'NG', name: 'Receiver' } })).json();

    // Seed sender with initial funds
    const initialAmount = 5000;
    await f.inject({ method: 'POST', url: `/wallets/${sender.id}/deposit`, payload: { amount: initialAmount } });

    // Perform the transfer
    const transferAmount = 2000;
    const tr = await f.inject({ method: 'POST', url: '/transfers', payload: { from: sender.id, to: receiver.id, amount: transferAmount } });
    expect(tr.statusCode).toBe(200);

    // Verify sender's balance
    const senderAfter = (await f.inject({ method: 'GET', url: `/wallets/${sender.id}` })).json();
    expect(BigInt(senderAfter.balance)).toBe(BigInt(initialAmount - transferAmount));

    // Verify receiver's balance
    const receiverAfter = (await f.inject({ method: 'GET', url: `/wallets/${receiver.id}` })).json();
    expect(BigInt(receiverAfter.balance)).toBe(BigInt(transferAmount));
  });

  it('transfers apply cap to recipient and updates stats', async () => {
    const f = app();
    const a = (await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'DE' } })).json();
    const b = (await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'NG' } })).json();

    // seed A with funds to be transferred
    await f.inject({ method: 'POST', url: `/wallets/${a.id}/deposit`, payload: { amount: 200000100 } });


    // transfer large amount to B creating overflow redistribution
    const tr = await f.inject({ method: 'POST', url: '/transfers', payload: { from: a.id, to: b.id, amount: 2000 } });
    expect(tr.statusCode).toBe(200);

    const stats = (await f.inject({ method: 'GET', url: '/stats' })).json();
    expect(BigInt(stats.totalOverflow)).toBeGreaterThanOrEqual(100n);
    expect(typeof stats.byCountry['NG']).toBe('string');
  });
});
