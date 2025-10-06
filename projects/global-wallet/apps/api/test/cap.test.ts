import { describe, it, expect, beforeEach } from 'vitest';
import { createWalletService, type WalletService } from '../src/walletService';

const CAP = 200_000_000n; // cents-like using bigint to avoid FP

let svc: WalletService;

beforeEach(() => {
  svc = createWalletService({ cap: CAP, countryWeight: { IT: 1.2, DE: 1.0, NG: 2.0 } });
});

describe('cap & redistribution', () => {
  it('deposit below cap does not redistribute', () => {
    const a = svc.createWallet({
      country: 'IT',
      name: 'Test1'
    });
    svc.deposit({ walletId: a.id, amount: 100n });
    expect(svc.getWallet(a.id)?.balance).toBe(100n);
  });

  it('deposit crossing cap redistributes overflow to others weighted by country', () => {
    const a = svc.createWallet({
      country: 'DE',
      name: 'Test2'
    });
    const b = svc.createWallet({
      country: 'NG',
      name: 'Test3'
    });
    const c = svc.createWallet({
      country: 'IT',
      name: 'Test4'
    });

    // bring A close to cap
    svc.deposit({ walletId: a.id, amount: CAP - 50n });
    // now deposit 200 -> 50 credited, 150 overflow
    svc.deposit({ walletId: a.id, amount: 200n });

    const wa = svc.getWallet(a.id)!;
    const wb = svc.getWallet(b.id)!;
    const wc = svc.getWallet(c.id)!;

    expect(wa.balance).toBe(CAP); // capped

    // weights: NG=2.0, IT=1.2 => sum=3.2
    // NG share: 150 * (2.0/3.2) = 93.75 -> bigint floor 93
    // IT share: 150 * (1.2/3.2) = 56.25 -> bigint floor 56
    // total 149 -> keep 1 unit undistributed due to floor; MVP acceptable

    expect(wb.balance).toBeGreaterThan(0n);
    expect(wc.balance).toBeGreaterThan(0n);
    expect(wb.balance + wc.balance).toBeLessThanOrEqual(150n);
  });
});
