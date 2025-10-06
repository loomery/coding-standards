const itFormatter = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 })

export function formatAmount(value: string | number | bigint): string {
    if (typeof value === 'bigint') return itFormatter.format(Number(value))
    if (typeof value === 'number') return itFormatter.format(value)
    // string
    const n = Number(value)
    if (Number.isNaN(n)) return String(value)
    return itFormatter.format(n)
}


