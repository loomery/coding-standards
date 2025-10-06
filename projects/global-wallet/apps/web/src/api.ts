const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export async function createWallet(country: string, name: string) {
    const r = await fetch(`${API}/wallets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country, name }),
    });
    return r.json();
}

export async function getWallet(id: string) {
    const r = await fetch(`${API}/wallets/${id}`);
    return r.json();
}

export async function deposit(id: string, amount: number) {
    const r = await fetch(`${API}/wallets/${id}/deposit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
    });
    return r.json();
}

export async function transfer(from: string, to: string, amount: number) {
    const r = await fetch(`${API}/transfers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to, amount }),
    });
    return r.json();
}

export async function getStats() {
    const r = await fetch(`${API}/stats`);
    return r.json();
}

export async function getWallets() {
    const r = await fetch(`${API}/wallets`);
    return r.json();
}

export async function deleteWallet(id: string) {
    const r = await fetch(`${API}/wallets/${id}`, { method: 'DELETE' });
    if (!r.ok && r.status !== 204) throw new Error('delete failed');
}


