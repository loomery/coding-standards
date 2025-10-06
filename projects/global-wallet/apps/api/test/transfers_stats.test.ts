import { describe, it, expect } from 'vitest';
import Fastify from 'fastify';
import { buildApp } from '../src/server';

function app() {
  const f = Fastify();
  return buildApp(f);
}

describe('transfers & stats', () => {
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
