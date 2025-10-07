import { useEffect, useState } from 'react'
import './App.css'
import { createWallet, deposit, getStats, getWallet, transfer, getWallets, deleteWallet, setMode } from './api'
import { formatAmount } from './format'
import { WalletList } from './components/WalletList'

type Wallet = { id: string; country: string; name: string; balance: string }

function App() {
  const [country, setCountry] = useState('IT')
  const [created, setCreated] = useState<Wallet | null>(null)
  const [walletId, setWalletId] = useState('')
  const [amount, setAmount] = useState(0)
  const [amountStr, setAmountStr] = useState('')
  const [toId, setToId] = useState('')
  const [name, setName] = useState('')
  const [stats, setStats] = useState<{ totalOverflow: string; byCountry: Record<string, string>; pots?: Record<string, string> } | null>(null)
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [log, setLog] = useState<string[]>([])
  const [mode, setModeState] = useState<'weighted' | 'countryPot'>('weighted')

  async function refreshStats() {
    const s = await getStats()
    setStats(s)
  }

  async function refreshWallets() {
    const w = await getWallets()
    setWallets(w.wallets)
  }

  useEffect(() => {
    ; (async () => {
      await refreshStats()
      await refreshWallets()
    })()
  }, [])

  return (
    <div style={{ padding: 16, maxWidth: 800, margin: '0 auto' }}>
      <h1>Global Wallet MVP</h1>
      <h2>Cap at 200'000'000 units</h2>

      <section style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16 }}>
        <strong>Redistribution mode:</strong>
        <select value={mode} onChange={async e => { const m = e.target.value as 'weighted' | 'countryPot'; await setMode(m); setModeState(m); await refreshStats(); await refreshWallets(); setLog(l => [`Mode set to ${m}. Data reset.`, ...l]) }}>
          <option value="weighted">weighted</option>
          <option value="countryPot">countryPot</option>
        </select>
        <span style={{ color: '#666' }}>(switching resets data)</span>
      </section>


      <section style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
        <h2>Create wallet</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label>Country: </label>
          <input value={country} onChange={e => setCountry(e.target.value)} />
          <label>Name: </label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="optional" />
          <button onClick={async () => { const w = await createWallet(country, name); setCreated(w); setWalletId(w.id); await refreshStats(); await refreshWallets(); setLog(l => [`Created wallet ${w.name ?? w.id} (${w.country})`, ...l]) }}>Create</button>
        </div>
        {created && (
          <div>
            <strong>Created:</strong> <code>{created.id}</code> ({created.country}) balance: {formatAmount(created.balance)}
          </div>
        )}
      </section>

      <section style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
        <h2>Deposit</h2>
        <div>
          <label>Wallet: </label>
          <select value={walletId} onChange={e => setWalletId(e.target.value)}>
            <option value="" disabled>Select a wallet</option>
            {wallets.map(w => (
              <option key={w.id} value={w.id}>{w.name ?? w.id} — {w.country} — {w.balance}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Amount: </label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="es. 200.000.000"
            value={amountStr}
            onChange={e => {
              const raw = e.target.value
              setAmountStr(raw)
              const normalized = raw.replace(/[^0-9]/g, '')
              setAmount(parseInt(normalized || '0', 10))
            }}
          />
          <button onClick={async () => { const before = wallets.find(w => w.id === walletId); await deposit(walletId, amount); const w = await getWallet(walletId); setCreated(w); await refreshStats(); await refreshWallets(); const after = await getWallet(walletId); setLog(l => [`Deposit ${formatAmount(amount)} → wallet ${walletId} now ${formatAmount(after.balance)} (was ${formatAmount(before?.balance ?? '0')})`, ...l]) }}>Deposit</button>
        </div>
      </section>

      <section style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
        <h2>Transfer</h2>
        <div>
          <label>From: </label>
          <select value={walletId} onChange={e => setWalletId(e.target.value)}>
            <option value="" disabled>Select a wallet</option>
            {wallets.map(w => (
              <option key={w.id} value={w.id}>{w.name ?? w.id} — {w.country} — {w.balance}</option>
            ))}
          </select>
        </div>
        <div>
          <label>To: </label>
          <select value={toId} onChange={e => setToId(e.target.value)}>
            <option value="" disabled>Select a wallet</option>
            {wallets.map(w => (
              <option key={w.id} value={w.id}>{w.name ?? w.id} — {w.country} — {w.balance}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Amount: </label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="es. 200.000.000"
            value={amountStr}
            onChange={e => {
              const raw = e.target.value
              setAmountStr(raw)
              const normalized = raw.replace(/[^0-9]/g, '')
              setAmount(parseInt(normalized || '0', 10))
            }}
          />
          <button onClick={async () => { await transfer(walletId, toId, amount); await refreshStats(); await refreshWallets(); setLog(l => [`Transfer ${formatAmount(amount)} from ${walletId} to ${toId}`, ...l]) }}>Transfer</button>
        </div>
      </section>

      <section style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
        <h2>Stats</h2>
        {stats && (
          <div>
            <div>Total Overflow: {formatAmount(stats.totalOverflow)}</div>
            <ul>
              {Object.entries(stats.byCountry).map(([k, v]) => (
                <li key={k}>{k}: {formatAmount(v)}</li>
              ))}
            </ul>
            {stats.pots && (
              <div style={{ marginTop: 8 }}>
                <h3>Country Pots</h3>
                <ul>
                  {Object.entries(stats.pots).map(([k, v]) => (
                    <li key={k}>{k}: {formatAmount(v)}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      <section style={{ display: 'grid', gap: 8 }}>
        <h2>Wallets</h2>
        <WalletList
          wallets={wallets.map(w => ({ ...w, balance: formatAmount(w.balance) }))}
          onDelete={async (id) => {
            await deleteWallet(id)
            await refreshWallets()
            setLog(l => [`Deleted wallet ${id}`, ...l])
            if (walletId === id) setWalletId('')
            if (toId === id) setToId('')
          }}
        />

        <h2>Operations Log</h2>
        <ol>
          {log.map((x, i) => (<li key={i}>{x}</li>))}
        </ol>
      </section>
    </div>
  )
}

export default App
