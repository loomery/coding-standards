import { describe, it, expect } from 'vitest';
import Fastify from 'fastify';
import { buildApp } from '../src/server';

function app() {
  const f = Fastify();
  return buildApp(f);
}

describe('routes', () => {
  it('creates and fetches a wallet', async () => {
    const f = app();
    const res = await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'IT' } });
    expect(res.statusCode).toBe(201);
    const w = res.json();

    const res2 = await f.inject({ method: 'GET', url: `/wallets/${w.id}` });
    expect(res2.statusCode).toBe(200);
    const w2 = res2.json();
    expect(w2.id).toBe(w.id);
  });

  it('deposit applies cap and redistributes', async () => {
    const f = app();
    const a = (await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'DE' } })).json();
    const b = (await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'NG' } })).json();
    const c = (await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'IT' } })).json();

    // near cap
    await f.inject({ method: 'POST', url: `/wallets/${a.id}/deposit`, payload: { amount: 200000000 - 50 } });
    // overflow event
    const dep = await f.inject({ method: 'POST', url: `/wallets/${a.id}/deposit`, payload: { amount: 200 } });
    expect(dep.statusCode).toBe(200);

    const wa = (await f.inject({ method: 'GET', url: `/wallets/${a.id}` })).json();
    const wb = (await f.inject({ method: 'GET', url: `/wallets/${b.id}` })).json();
    const wc = (await f.inject({ method: 'GET', url: `/wallets/${c.id}` })).json();

    expect(BigInt(wa.balance)).toBe(200000000n);
    expect(BigInt(wb.balance)).toBeGreaterThan(0n);
    expect(BigInt(wc.balance)).toBeGreaterThan(0n);
  });
});
