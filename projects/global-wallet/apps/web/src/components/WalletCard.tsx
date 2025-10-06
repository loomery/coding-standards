type Wallet = { id: string; country: string; name: string; balance: string }

interface WalletCardProps {
    wallet: Wallet;
    onDelete?: (id: string) => void;
}

export function WalletCard({ wallet, onDelete }: WalletCardProps) {
    return (
        <div className="card wallet-card">
            <div className="wallet-card__header">
                <div className="wallet-card__title">
                    <span className="wallet-card__name">{wallet.name ?? wallet.id}</span>
                    <span className="wallet-card__country">{wallet.country}</span>
                </div>
                {onDelete && (
                    <button
                        className="icon-button icon-button--danger"
                        title={`Delete ${wallet.name ?? wallet.id}`}
                        aria-label={`Delete ${wallet.name ?? wallet.id}`}
                        onClick={() => onDelete(wallet.id)}
                    >
                        🗑️
                    </button>
                )}
            </div>
            <div className="wallet-card__balance">
                Balance: <strong>{wallet.balance}</strong>
            </div>
            <div className="wallet-card__id">ID: <code>{wallet.id}</code></div>
        </div>
    )
}


