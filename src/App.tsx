import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  LayoutGrid, 
  Briefcase, 
  User, 
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Bell,
  Wallet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  ResponsiveContainer, 
  YAxis 
} from 'recharts';
import { io, Socket } from 'socket.io-client';

// --- Types ---
interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  history?: { value: number }[];
}

// --- Components ---

const Sparkline = ({ data, isPositive }: { data: any[], isPositive: boolean }) => (
  <div className="h-12 w-24">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id={`grad-${isPositive}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={isPositive ? '#00D09C' : '#EB5B3C'} stopOpacity={0.3}/>
            <stop offset="95%" stopColor={isPositive ? '#00D09C' : '#EB5B3C'} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <Area 
          type="monotone" 
          dataKey="value" 
          stroke={isPositive ? '#00D09C' : '#EB5B3C'} 
          strokeWidth={2}
          fillOpacity={1} 
          fill={`url(#grad-${isPositive})`} 
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

const InvestmentCard = ({ total, current }: { total: number, current: number }) => {
  const returns = current - total;
  const returnsPercentage = (returns / total) * 100;
  const isPositive = returns >= 0;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-8">
      <div className="flex justify-between items-start mb-6">
        <div>
          <p className="text-gray-500 text-sm font-medium mb-1">Total Investment</p>
          <h2 className="text-2xl font-bold text-gray-900">₹{total.toLocaleString()}</h2>
        </div>
        <div className="text-right">
          <p className="text-gray-500 text-sm font-medium mb-1">Current Value</p>
          <h2 className="text-2xl font-bold text-gray-900">₹{current.toLocaleString()}</h2>
        </div>
      </div>
      
      <div className={`flex items-center gap-2 p-3 rounded-2xl ${isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
        {isPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
        <span className="font-bold">
          {isPositive ? '+' : ''}₹{Math.abs(returns).toLocaleString()} ({returnsPercentage.toFixed(2)}%)
        </span>
        <span className="text-xs opacity-70 ml-auto font-medium uppercase tracking-wider">Total Returns</span>
      </div>
    </div>
  );
};

const StockItem = ({ stock }: { stock: Stock; key?: React.Key }) => {
  const isPositive = stock.change >= 0;
  
  // Mock history for sparkline
  const mockHistory = useMemo(() => 
    Array.from({ length: 10 }, (_, i) => ({ 
      value: stock.price + (Math.random() - 0.5) * 50 
    })), [stock.symbol]);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-colors cursor-pointer group"
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center font-bold text-gray-600 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-colors">
          {stock.symbol[0]}
        </div>
        <div>
          <h4 className="font-bold text-gray-900">{stock.symbol}</h4>
          <p className="text-xs text-gray-500 truncate w-32">{stock.name}</p>
        </div>
      </div>

      <div className="hidden sm:block">
        <Sparkline data={mockHistory} isPositive={isPositive} />
      </div>

      <div className="text-right">
        <p className="font-bold text-gray-900">₹{stock.price.toLocaleString()}</p>
        <div className={`flex items-center justify-end gap-1 text-xs font-bold ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
          {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {Math.abs(stock.change).toFixed(2)}%
        </div>
      </div>
    </motion.div>
  );
};

export default function App() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('explore');

  useEffect(() => {
    const socket: Socket = io();
    
    socket.on('market_update', (updatedStocks: Stock[]) => {
      setStocks(updatedStocks);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const filteredStocks = stocks.filter(s => 
    s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900 font-sans pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#F9FAFB]/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#00D09C] rounded-2xl flex items-center justify-center text-white">
            <TrendingUp size={24} />
          </div>
          <h1 className="text-xl font-black tracking-tight text-[#00D09C]">GrowwClone</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
            <Bell size={22} />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
            <Wallet size={22} />
          </button>
          <div className="w-10 h-10 rounded-full bg-gray-200 border-2 border-white shadow-sm overflow-hidden">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Avatar" referrerPolicy="no-referrer" />
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 pt-4">
        {/* Search Bar */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search stocks, mutual funds..."
            className="w-full bg-white border-none rounded-2xl py-4 pl-12 pr-4 shadow-sm focus:ring-2 focus:ring-[#00D09C] transition-all text-sm font-medium"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Investment Summary */}
        <InvestmentCard total={125000} current={142850} />

        {/* Trending Stocks */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Trending Stocks</h3>
          <button className="text-[#00D09C] text-sm font-bold flex items-center gap-1">
            See all <ChevronRight size={16} />
          </button>
        </div>

        <div className="bg-white rounded-3xl p-2 shadow-sm border border-gray-100">
          <AnimatePresence mode="popLayout">
            {filteredStocks.length > 0 ? (
              filteredStocks.map((stock) => (
                <StockItem key={stock.symbol} stock={stock} />
              ))
            ) : (
              <div className="p-8 text-center text-gray-400 text-sm">
                No stocks found matching "{searchQuery}"
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-8 py-4 flex justify-between items-center z-50">
        <NavButton 
          active={activeTab === 'explore'} 
          onClick={() => setActiveTab('explore')}
          icon={<LayoutGrid size={24} />}
          label="Explore"
        />
        <NavButton 
          active={activeTab === 'investments'} 
          onClick={() => setActiveTab('investments')}
          icon={<Briefcase size={24} />}
          label="Investments"
        />
        <NavButton 
          active={activeTab === 'profile'} 
          onClick={() => setActiveTab('profile')}
          icon={<User size={24} />}
          label="Profile"
        />
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-[#00D09C]' : 'text-gray-400 hover:text-gray-600'}`}
    >
      <div className={`p-1 rounded-xl transition-all ${active ? 'bg-emerald-50' : ''}`}>
        {icon}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}
