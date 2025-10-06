import { describe, it, expect } from 'vitest';
import Fastify from 'fastify';
import { buildApp } from '../src/server';

function app() {
  const f = Fastify();
  return buildApp(f);
}

describe('edge cases', () => {
  it('should return 404 for a non-existent wallet', async () => {
    const f = app();
    const res = await f.inject({ method: 'GET', url: '/wallets/w_999' });
    expect(res.statusCode).toBe(404);
  });

  it('should prevent depositing a negative amount', async () => {
    const f = app();
    const wallet = (await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'IT' } })).json();
    
    // This should be rejected by the service logic, not the server
    // The service throws an error, so the server should catch it and return a 500-level error.
    // A 400 would be better, let's refine the server handler for this.
    const res = await f.inject({ method: 'POST', url: `/wallets/${wallet.id}/deposit`, payload: { amount: -100 } });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toBe('Negative deposit');
  });

  it('should prevent transfer with insufficient funds', async () => {
    const f = app();
    const sender = (await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'DE' } })).json();
    const receiver = (await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'NG' } })).json();

    await f.inject({ method: 'POST', url: `/wallets/${sender.id}/deposit`, payload: { amount: 100 } });

    const res = await f.inject({ method: 'POST', url: '/transfers', payload: { from: sender.id, to: receiver.id, amount: 200 } });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toBe('Insufficient funds');
  });

  it('should return 404 when transferring from a non-existent wallet', async () => {
    const f = app();
    const receiver = (await f.inject({ method: 'POST', url: '/wallets', payload: { country: 'NG' } })).json();
    const res = await f.inject({ method: 'POST', url: '/transfers', payload: { from: 'w_999', to: receiver.id, amount: 100 } });
    expect(res.statusCode).toBe(404);
  });
});
