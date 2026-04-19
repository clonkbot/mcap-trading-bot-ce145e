import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount, useBalance } from 'wagmi'
import { formatEther } from 'viem'
import { useState, useEffect } from 'react'

// Mock data for demonstration - in production would come from on-chain/API
const MOCK_TOKENS = [
  { symbol: 'PEPE2', address: '0x1234...abcd', marketCap: 85000, price: 0.00000042, change24h: 12.5, holding: 1250000 },
  { symbol: 'WOJAK', address: '0x5678...efgh', marketCap: 920000, price: 0.0000156, change24h: -5.2, holding: 0 },
  { symbol: 'DEGEN', address: '0x9abc...ijkl', marketCap: 1250000, price: 0.00089, change24h: 45.8, holding: 5000 },
  { symbol: 'CHAD', address: '0xdef0...mnop', marketCap: 45000, price: 0.0000012, change24h: 88.3, holding: 0 },
]

interface Trade {
  id: string
  type: 'BUY' | 'SELL'
  token: string
  amount: string
  marketCap: string
  timestamp: Date
  status: 'PENDING' | 'CONFIRMED' | 'FAILED'
  txHash?: string
}

function TradingBot() {
  const { address } = useAccount()
  const { data: balance } = useBalance({ address })

  const [buyThreshold, setBuyThreshold] = useState(100000)
  const [sellThreshold, setSellThreshold] = useState(1000000)
  const [slippage, setSlippage] = useState(0.5)
  const [gasMultiplier, setGasMultiplier] = useState(1.1)
  const [botActive, setBotActive] = useState(false)
  const [trades, setTrades] = useState<Trade[]>([
    { id: '1', type: 'BUY', token: 'PEPE2', amount: '0.05 ETH', marketCap: '$85K', timestamp: new Date(Date.now() - 120000), status: 'CONFIRMED', txHash: '0xabc...' },
    { id: '2', type: 'SELL', token: 'DEGEN', amount: '5000 DEGEN', marketCap: '$1.25M', timestamp: new Date(Date.now() - 60000), status: 'PENDING' },
  ])
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const formatMarketCap = (mc: number) => {
    if (mc >= 1000000) return `$${(mc / 1000000).toFixed(2)}M`
    return `$${(mc / 1000).toFixed(0)}K`
  }

  const getMarketCapStatus = (mc: number) => {
    if (mc < buyThreshold) return 'buy-zone'
    if (mc > sellThreshold) return 'sell-zone'
    return 'hold-zone'
  }

  const executeTrade = (type: 'BUY' | 'SELL', token: string) => {
    const newTrade: Trade = {
      id: Date.now().toString(),
      type,
      token,
      amount: type === 'BUY' ? '0.05 ETH' : `1000 ${token}`,
      marketCap: formatMarketCap(MOCK_TOKENS.find(t => t.symbol === token)?.marketCap || 0),
      timestamp: new Date(),
      status: 'PENDING',
    }
    setTrades(prev => [newTrade, ...prev])

    setTimeout(() => {
      setTrades(prev => prev.map(t => t.id === newTrade.id ? { ...t, status: 'CONFIRMED', txHash: '0x' + Math.random().toString(16).slice(2, 10) + '...' } : t))
    }, 3000)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-[#e0e0e0] font-mono relative overflow-hidden">
      {/* Scan-line overlay */}
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.03)_50%)] bg-[length:100%_4px] z-50" />

      {/* Subtle grid background */}
      <div className="pointer-events-none fixed inset-0 opacity-[0.03]" style={{
        backgroundImage: 'linear-gradient(#00ff88 1px, transparent 1px), linear-gradient(90deg, #00ff88 1px, transparent 1px)',
        backgroundSize: '60px 60px'
      }} />

      {/* Header */}
      <header className="relative z-10 border-b border-[#1a1a1c] bg-[#0a0a0b]/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${botActive ? 'bg-[#00ff88] animate-pulse' : 'bg-[#333]'}`} />
                <h1 className="text-lg md:text-xl font-bold tracking-tight text-white font-sans">
                  MCAP<span className="text-[#00ff88]">_</span>BOT
                </h1>
              </div>
              <div className="hidden md:flex items-center gap-2 text-xs text-[#666] border-l border-[#1a1a1c] pl-4">
                <span className="text-[#00d4ff]">BASE</span>
                <span>•</span>
                <span>UNISWAP V3</span>
              </div>
            </div>

            <div className="flex items-center gap-3 md:gap-4">
              <div className="hidden sm:flex flex-col items-end text-xs">
                <span className="text-[#666]">SYSTEM TIME</span>
                <span className="text-[#00d4ff] tabular-nums">{currentTime.toLocaleTimeString()}</span>
              </div>
              <ConnectButton.Custom>
                {({ account, chain, openAccountModal, openChainModal, openConnectModal, mounted }) => {
                  const ready = mounted
                  const connected = ready && account && chain

                  return (
                    <div {...(!ready && { 'aria-hidden': true, style: { opacity: 0, pointerEvents: 'none', userSelect: 'none' } })}>
                      {!connected ? (
                        <button
                          onClick={openConnectModal}
                          className="px-4 py-2.5 bg-[#00ff88] text-[#0a0a0b] text-sm font-bold hover:bg-[#00dd77] transition-colors"
                        >
                          CONNECT WALLET
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={openChainModal}
                            className="px-3 py-2 bg-[#1a1a1c] text-xs hover:bg-[#252527] transition-colors"
                          >
                            {chain.name}
                          </button>
                          <button
                            onClick={openAccountModal}
                            className="px-3 py-2 bg-[#1a1a1c] text-xs hover:bg-[#252527] transition-colors flex items-center gap-2"
                          >
                            <span className="text-[#00ff88]">{balance ? parseFloat(formatEther(balance.value)).toFixed(4) : '0'} ETH</span>
                            <span className="text-[#666]">|</span>
                            <span>{account.displayName}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )
                }}
              </ConnectButton.Custom>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">

        {/* Strategy Controls */}
        <section className="mb-6 md:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <h2 className="text-xs text-[#666] tracking-widest">STRATEGY CONFIGURATION</h2>
            <button
              onClick={() => setBotActive(!botActive)}
              className={`px-6 py-3 text-sm font-bold transition-all ${
                botActive
                  ? 'bg-[#ff4d4d] text-white hover:bg-[#ff3333]'
                  : 'bg-[#00ff88] text-[#0a0a0b] hover:bg-[#00dd77]'
              }`}
            >
              {botActive ? '■ STOP BOT' : '▶ START BOT'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Buy Threshold */}
            <div className="bg-[#0f0f10] border border-[#1a1a1c] p-4">
              <label className="block text-xs text-[#00ff88] mb-2 tracking-wider">BUY THRESHOLD</label>
              <div className="flex items-center gap-2">
                <span className="text-[#666]">$</span>
                <input
                  type="number"
                  value={buyThreshold}
                  onChange={(e) => setBuyThreshold(Number(e.target.value))}
                  className="flex-1 bg-transparent text-xl font-bold text-white focus:outline-none w-full"
                />
              </div>
              <p className="text-xs text-[#444] mt-2">Auto-buy below this MCAP</p>
            </div>

            {/* Sell Threshold */}
            <div className="bg-[#0f0f10] border border-[#1a1a1c] p-4">
              <label className="block text-xs text-[#ff4d4d] mb-2 tracking-wider">SELL THRESHOLD</label>
              <div className="flex items-center gap-2">
                <span className="text-[#666]">$</span>
                <input
                  type="number"
                  value={sellThreshold}
                  onChange={(e) => setSellThreshold(Number(e.target.value))}
                  className="flex-1 bg-transparent text-xl font-bold text-white focus:outline-none w-full"
                />
              </div>
              <p className="text-xs text-[#444] mt-2">Auto-sell above this MCAP</p>
            </div>

            {/* Slippage */}
            <div className="bg-[#0f0f10] border border-[#1a1a1c] p-4">
              <label className="block text-xs text-[#00d4ff] mb-2 tracking-wider">SLIPPAGE TOLERANCE</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  value={slippage}
                  onChange={(e) => setSlippage(Number(e.target.value))}
                  className="flex-1 bg-transparent text-xl font-bold text-white focus:outline-none w-full"
                />
                <span className="text-[#666]">%</span>
              </div>
              <p className="text-xs text-[#444] mt-2">Max price impact allowed</p>
            </div>

            {/* Gas Multiplier */}
            <div className="bg-[#0f0f10] border border-[#1a1a1c] p-4">
              <label className="block text-xs text-[#f0a030] mb-2 tracking-wider">GAS MULTIPLIER</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  value={gasMultiplier}
                  onChange={(e) => setGasMultiplier(Number(e.target.value))}
                  className="flex-1 bg-transparent text-xl font-bold text-white focus:outline-none w-full"
                />
                <span className="text-[#666]">x</span>
              </div>
              <p className="text-xs text-[#444] mt-2">Priority gas adjustment</p>
            </div>
          </div>
        </section>

        {/* Token Watchlist */}
        <section className="mb-6 md:mb-8">
          <h2 className="text-xs text-[#666] tracking-widest mb-4">TOKEN WATCHLIST</h2>
          <div className="bg-[#0f0f10] border border-[#1a1a1c] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-[#1a1a1c] text-xs text-[#666]">
                    <th className="text-left p-4 font-normal">TOKEN</th>
                    <th className="text-right p-4 font-normal">MARKET CAP</th>
                    <th className="text-right p-4 font-normal">PRICE</th>
                    <th className="text-right p-4 font-normal">24H</th>
                    <th className="text-right p-4 font-normal">HOLDING</th>
                    <th className="text-center p-4 font-normal">STATUS</th>
                    <th className="text-center p-4 font-normal">MANUAL</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_TOKENS.map((token) => {
                    const status = getMarketCapStatus(token.marketCap)
                    return (
                      <tr key={token.symbol} className="border-b border-[#1a1a1c]/50 hover:bg-[#151517] transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-[#1a1a1c] rounded-full flex items-center justify-center text-xs font-bold">
                              {token.symbol.slice(0, 2)}
                            </div>
                            <div>
                              <div className="font-bold text-white">{token.symbol}</div>
                              <div className="text-xs text-[#666]">{token.address}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-right font-bold tabular-nums">
                          {formatMarketCap(token.marketCap)}
                        </td>
                        <td className="p-4 text-right tabular-nums text-[#888]">
                          ${token.price.toFixed(8)}
                        </td>
                        <td className={`p-4 text-right tabular-nums ${token.change24h >= 0 ? 'text-[#00ff88]' : 'text-[#ff4d4d]'}`}>
                          {token.change24h >= 0 ? '+' : ''}{token.change24h}%
                        </td>
                        <td className="p-4 text-right tabular-nums">
                          {token.holding > 0 ? token.holding.toLocaleString() : '-'}
                        </td>
                        <td className="p-4 text-center">
                          <span className={`inline-block px-2 py-1 text-xs font-bold ${
                            status === 'buy-zone' ? 'bg-[#00ff88]/10 text-[#00ff88]' :
                            status === 'sell-zone' ? 'bg-[#ff4d4d]/10 text-[#ff4d4d]' :
                            'bg-[#666]/10 text-[#666]'
                          }`}>
                            {status === 'buy-zone' ? 'BUY ZONE' : status === 'sell-zone' ? 'SELL ZONE' : 'HOLD'}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => executeTrade('BUY', token.symbol)}
                              className="px-3 py-1.5 bg-[#00ff88]/10 text-[#00ff88] text-xs font-bold hover:bg-[#00ff88]/20 transition-colors"
                            >
                              BUY
                            </button>
                            {token.holding > 0 && (
                              <button
                                onClick={() => executeTrade('SELL', token.symbol)}
                                className="px-3 py-1.5 bg-[#ff4d4d]/10 text-[#ff4d4d] text-xs font-bold hover:bg-[#ff4d4d]/20 transition-colors"
                              >
                                SELL
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Trade History */}
        <section>
          <h2 className="text-xs text-[#666] tracking-widest mb-4">LIVE TRADE MONITOR</h2>
          <div className="bg-[#0f0f10] border border-[#1a1a1c] p-4">
            {trades.length === 0 ? (
              <div className="text-center py-8 text-[#444]">
                No trades executed yet
              </div>
            ) : (
              <div className="space-y-2">
                {trades.map((trade) => (
                  <div
                    key={trade.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 gap-3 ${
                      trade.type === 'BUY' ? 'bg-[#00ff88]/5 border-l-2 border-[#00ff88]' : 'bg-[#ff4d4d]/5 border-l-2 border-[#ff4d4d]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className={`text-xs font-bold px-2 py-1 ${
                        trade.type === 'BUY' ? 'bg-[#00ff88] text-[#0a0a0b]' : 'bg-[#ff4d4d] text-white'
                      }`}>
                        {trade.type}
                      </span>
                      <div>
                        <span className="font-bold text-white">{trade.token}</span>
                        <span className="text-[#666] ml-2">{trade.amount}</span>
                        <span className="text-[#444] ml-2">@ {trade.marketCap}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="text-[#666]">
                        {trade.timestamp.toLocaleTimeString()}
                      </span>
                      <span className={`flex items-center gap-1 ${
                        trade.status === 'CONFIRMED' ? 'text-[#00ff88]' :
                        trade.status === 'PENDING' ? 'text-[#f0a030]' :
                        'text-[#ff4d4d]'
                      }`}>
                        {trade.status === 'PENDING' && (
                          <span className="inline-block w-2 h-2 bg-current rounded-full animate-pulse" />
                        )}
                        {trade.status}
                      </span>
                      {trade.txHash && (
                        <a
                          href={`https://basescan.org/tx/${trade.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#00d4ff] hover:underline"
                        >
                          {trade.txHash}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#1a1a1c] mt-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <p className="text-center text-[#444] text-xs">
            Requested by <span className="text-[#666]">@dinhhoang991</span> · Built by <span className="text-[#666]">@clonkbot</span>
          </p>
        </div>
      </footer>
    </div>
  )
}

function ConnectPrompt() {
  return (
    <div className="min-h-screen bg-[#0a0a0b] text-[#e0e0e0] font-mono relative overflow-hidden flex flex-col">
      {/* Scan-line overlay */}
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.03)_50%)] bg-[length:100%_4px] z-50" />

      {/* Grid background */}
      <div className="pointer-events-none fixed inset-0 opacity-[0.03]" style={{
        backgroundImage: 'linear-gradient(#00ff88 1px, transparent 1px), linear-gradient(90deg, #00ff88 1px, transparent 1px)',
        backgroundSize: '60px 60px'
      }} />

      {/* Header */}
      <header className="relative z-10 border-b border-[#1a1a1c] bg-[#0a0a0b]/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#333]" />
              <h1 className="text-lg md:text-xl font-bold tracking-tight text-white font-sans">
                MCAP<span className="text-[#00ff88]">_</span>BOT
              </h1>
            </div>
            <ConnectButton />
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#00ff88]/10 text-[#00ff88] text-xs font-bold mb-8 animate-pulse">
            <span className="w-2 h-2 bg-[#00ff88] rounded-full" />
            UNISWAP V3 ON BASE
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6 font-sans leading-tight">
            Automated Trading<br />
            <span className="text-[#00ff88]">Market Cap</span> Strategy
          </h2>

          <p className="text-[#666] text-base md:text-lg mb-8 leading-relaxed">
            Set your thresholds. Let the bot execute.<br />
            Buy low market cap gems. Sell at your targets.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 text-left max-w-lg mx-auto">
            <div className="bg-[#0f0f10] border border-[#1a1a1c] p-4">
              <div className="text-[#00ff88] text-2xl font-bold mb-1">$100K</div>
              <div className="text-xs text-[#666]">Default buy threshold</div>
            </div>
            <div className="bg-[#0f0f10] border border-[#1a1a1c] p-4">
              <div className="text-[#ff4d4d] text-2xl font-bold mb-1">$1M</div>
              <div className="text-xs text-[#666]">Default sell threshold</div>
            </div>
            <div className="bg-[#0f0f10] border border-[#1a1a1c] p-4">
              <div className="text-[#00d4ff] text-2xl font-bold mb-1">0.5%</div>
              <div className="text-xs text-[#666]">Slippage protection</div>
            </div>
          </div>

          <ConnectButton.Custom>
            {({ openConnectModal, mounted }) => (
              <button
                onClick={openConnectModal}
                disabled={!mounted}
                className="px-8 py-4 bg-[#00ff88] text-[#0a0a0b] text-lg font-bold hover:bg-[#00dd77] transition-colors"
              >
                CONNECT WALLET TO START
              </button>
            )}
          </ConnectButton.Custom>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#1a1a1c]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <p className="text-center text-[#444] text-xs">
            Requested by <span className="text-[#666]">@dinhhoang991</span> · Built by <span className="text-[#666]">@clonkbot</span>
          </p>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  const { isConnected } = useAccount()

  return isConnected ? <TradingBot /> : <ConnectPrompt />
}
