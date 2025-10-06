export type CountryCode = 'IT' | 'DE' | 'NG' | string;

export interface Wallet {
  id: string;
  country: CountryCode;
  name: string;
  balance: bigint;
  createdAt: number;
}

export interface CreateWalletInput { country: CountryCode; name: string }
export interface DepositInput { walletId: string; amount: bigint }
export interface TransferInput { toWalletId: string; amount: bigint }

export interface WalletServiceConfig {
  cap: bigint;
  countryWeight: Record<string, number>;
}

export interface WalletService {
  createWallet(input: CreateWalletInput): Wallet;
  getWallet(id: string): Wallet | undefined;
  listWallets(): Wallet[];
  deposit(input: DepositInput): void;
  withdraw(input: DepositInput): void;
  transfer(input: TransferInput): void;
  getStats(): { totalOverflow: bigint; byCountry: Record<string, bigint> };
  deleteWallet(id: string): boolean;
}

export interface TransferInput {
  fromWalletId: string;
  toWalletId: string;
  amount: bigint;
}

export function createWalletService(config: WalletServiceConfig): WalletService {
  const wallets = new Map<string, Wallet>();
  let seq = 0;
  let totalOverflow: bigint = 0n;
  const byCountry: Record<string, bigint> = {};

  function nextId(): string {
    seq += 1;
    return `w_${seq}`;
  }

  function getWeight(country: string): number {
    const w = config.countryWeight[country] ?? 1.0;
    return w > 0 ? w : 0;
  }

  function createWallet(input: CreateWalletInput): Wallet {
    const wallet: Wallet = {
      id: nextId(),
      country: input.country,
      name: input.name ?? 'Wallet',
      balance: 0n,
      createdAt: Date.now(),
    };
    wallets.set(wallet.id, wallet);
    if (byCountry[wallet.country] === undefined) byCountry[wallet.country] = 0n;
    return wallet;
  }

  function getWallet(id: string): Wallet | undefined {
    return wallets.get(id);
  }

  function listWallets(): Wallet[] {
    return Array.from(wallets.values());
  }

  function deposit(input: DepositInput): void {
    const wallet = wallets.get(input.walletId);
    if (!wallet) throw new Error('Wallet not found');
    if (input.amount < 0n) throw new Error('Negative deposit');

    const current = wallet.balance;
    const after = current + input.amount;
    let overflow = after > config.cap ? after - config.cap : 0n;
    const credited = input.amount - overflow;

    wallet.balance = current + credited;
    byCountry[wallet.country] = (byCountry[wallet.country] ?? 0n) + credited;

    if (overflow > 0n) {
      // prepare recipients (exclude source) and exclude wallets already at cap
      const recipients = Array.from(wallets.values()).filter(w => w.id !== wallet.id && w.balance < config.cap);
      if (recipients.length === 0) return; // no redistribution possible

      const weights = recipients.map(w => getWeight(w.country));
      const sumWeights = weights.reduce((a, b) => a + b, 0);
      if (sumWeights <= 0) return; // avoid div by zero

      // integer floor distribution; remainder stays undistributed for MVP
      let distributed: bigint = 0n;
      recipients.forEach((w, i) => {
        const share = BigInt(Math.floor(Number(overflow) * (weights[i] / sumWeights)));
        if (share > 0n) {
          const newBalance = w.balance + share;
          // MVP: truncate at cap without cascading overflow
          w.balance = newBalance > config.cap ? config.cap : newBalance;
          byCountry[w.country] = (byCountry[w.country] ?? 0n) + (w.balance - (newBalance > config.cap ? (newBalance - share) : (w.balance - share)));
          distributed += share;
        }
      });
      totalOverflow += distributed;
    }
  }

  function withdraw(input: DepositInput): void {
    const wallet = getWallet(input.walletId);
    if (!wallet) throw new Error('Wallet not found');
    if (input.amount < 0n) throw new Error('Negative withdraw');
    if (wallet.balance < input.amount) throw new Error('Insufficient funds');
    wallet.balance -= input.amount;
  }

  function transfer(input: TransferInput): void {
    const from = getWallet(input.fromWalletId);
    if (!from) throw new Error('Sender wallet not found');
    const to = getWallet(input.toWalletId);
    if (!to) throw new Error('Receiver wallet not found');

    withdraw({ walletId: input.fromWalletId, amount: input.amount });
    deposit({ walletId: input.toWalletId, amount: input.amount });
  }

  function getStats(): { totalOverflow: bigint; byCountry: Record<string, bigint> } {
    return { totalOverflow, byCountry: { ...byCountry } };
  }

  function deleteWallet(id: string): boolean {
    return wallets.delete(id);
  }

  return { createWallet, getWallet, listWallets, deposit, withdraw, transfer, getStats, deleteWallet };
}
