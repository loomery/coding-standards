import { WalletCard } from './WalletCard'

type Wallet = { id: string; country: string; name: string; balance: string }

interface WalletListProps {
    wallets: Wallet[]
    onDelete?: (id: string) => void
}

export function WalletList({ wallets, onDelete }: WalletListProps) {
    return (
        <div className="wallet-list">
            {wallets.map(w => (
                <WalletCard key={w.id} wallet={w} onDelete={onDelete} />
            ))}
        </div>
    )
}


