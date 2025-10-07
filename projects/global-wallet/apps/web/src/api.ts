const API_BASE = '/api';

export async function createWallet(country: string, name: string) {
    const r = await fetch(`${API_BASE}/wallets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country, name }),
    });
    return r.json();
}

export async function getWallet(id: string) {
    const r = await fetch(`${API_BASE}/wallets/${id}`);
    return r.json();
}

export async function deposit(id: string, amount: number) {
    const r = await fetch(`${API_BASE}/wallets/${id}/deposit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
    });
    return r.json();
}

export async function transfer(from: string, to: string, amount: number) {
    const r = await fetch(`${API_BASE}/transfers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to, amount }),
    });
    return r.json();
}

export async function getStats() {
    const r = await fetch(`${API_BASE}/stats`);
    return r.json();
}

export async function setMode(mode: 'weighted' | 'countryPot') {
    const r = await fetch(`${API_BASE}/mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
    });
    return r.json();
}

export async function getWallets() {
    const r = await fetch(`${API_BASE}/wallets`);
    return r.json();
}

export async function deleteWallet(id: string) {
    const r = await fetch(`${API_BASE}/wallets/${id}`, { method: 'DELETE' });
    if (!r.ok && r.status !== 204) throw new Error('delete failed');
}


