import { useState, useEffect, useRef } from 'react';
import { Product, CartItem, Transaction, PaymentType } from './types';
import { 
  LayoutGrid, ShoppingBag, History, Settings, Upload, Search, 
  Plus, Minus, X, Barcode, Trash2, ShoppingCart, CreditCard, 
  Banknote, Landmark, ArrowLeft, CheckCircle2, Download, Printer, RefreshCw 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import Papa from 'papaparse';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

// --- Types & Constants ---
const INITIAL_PRODUCTS: Product[] = [
  { id: '1', barcode: '123456789', name: 'Fresh Milk 1L', price: 2.50, category: 'Dairy' },
  { id: '2', barcode: '987654321', name: 'Whole Wheat Bread', price: 1.80, category: 'Bakery' },
  { id: '3', barcode: '456123789', name: 'Organic Eggs (12pk)', price: 4.20, category: 'Dairy' },
  { id: '4', barcode: '789456123', name: 'Arabica Coffee 250g', price: 8.50, category: 'Beverages' },
  { id: '5', barcode: '321654987', name: 'Greek Yogurt 500g', price: 3.75, category: 'Dairy' },
];

type ViewState = 'catalog' | 'checkout' | 'receipt';

// --- Sub-Components ---

const ProductCatalog = ({ products, onAddProduct, onImportCSV }: { 
  products: Product[], onAddProduct: (p: Product) => void, onImportCSV: (ps: Product[]) => void 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.barcode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const imported: Product[] = results.data.map((row: any, i: number) => ({
          id: `imp-${Date.now()}-${i}`,
          barcode: row.barcode || '',
          name: row.name || 'Unknown',
          price: parseFloat(row.price || '0'),
          category: row.category || ''
        })).filter(p => p.name && !isNaN(p.price));
        onImportCSV(imported);
      }
    });
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="p-4 bg-slate-50/50 border-b border-slate-100">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-slate-800">Products</h2>
          <button onClick={() => fileInputRef.current?.click()} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-2">
            <Upload size={14} /> Import CSV
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv" className="hidden" />
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" placeholder="Search products..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filteredProducts.map(p => (
          <motion.button 
            key={p.id} 
            whileTap={{ scale: 0.95 }}
            onClick={() => onAddProduct(p)} 
            className="w-full flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl hover:border-indigo-200 hover:bg-indigo-50/30 transition-all group active:bg-indigo-100 shadow-sm"
          >
            <div className="text-left">
              <p className="font-bold text-slate-800">{p.name}</p>
              <p className="text-[10px] font-mono text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded inline-block mt-1">{p.barcode}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-black text-indigo-600 text-lg">${p.price.toFixed(2)}</span>
              <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 lg:opacity-0 transition-opacity">
                <Plus size={16} />
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

const CartView = ({ items, onUpdate, onRemove, onCheckout }: { 
  items: CartItem[], onUpdate: (id: string, d: number) => void, onRemove: (id: string) => void, onCheckout: () => void 
}) => {
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
        <h2 className="font-bold text-slate-800">Current Order</h2>
        <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">{items.length} items</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-300">
            <ShoppingCart size={40} className="mb-2 opacity-20" />
            <p className="text-sm">Cart is empty</p>
          </div>
        ) : (
          items.map(item => (
            <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex-1 min-w-0 mr-2">
                <p className="font-medium text-slate-800 truncate">{item.name}</p>
                <p className="text-xs text-slate-500">${item.price.toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-white border border-slate-200 rounded-lg">
                  <button onClick={() => onUpdate(item.id, -1)} className="p-1 hover:bg-slate-50"><Minus size={12} /></button>
                  <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                  <button onClick={() => onUpdate(item.id, 1)} className="p-1 hover:bg-slate-50"><Plus size={12} /></button>
                </div>
                <button onClick={() => onRemove(item.id)} className="text-slate-400 hover:text-rose-500"><Trash2 size={16} /></button>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="p-4 bg-slate-50 border-t border-slate-100">
        <div className="flex justify-between mb-4">
          <span className="text-slate-500 font-medium">Total</span>
          <span className="text-xl font-black text-slate-900">${total.toFixed(2)}</span>
        </div>
        <button disabled={items.length === 0} onClick={onCheckout} className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl disabled:bg-slate-300 shadow-lg shadow-indigo-100 active:scale-[0.98] transition-all">
          Checkout
        </button>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('pos_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });
  
  const [cart, setCart] = useState<CartItem[]>([]);
  const [view, setView] = useState<ViewState>('catalog');
  const [currentTransaction, setCurrentTransaction] = useState<Transaction | null>(null);
  const [activeTab, setActiveTab] = useState<'pos' | 'history'>('pos');

  useEffect(() => {
    localStorage.setItem('pos_products', JSON.stringify(products));
  }, [products]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const completeTransaction = (paymentType: PaymentType) => {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const transaction: Transaction = {
      id: `tx-${Date.now()}`,
      items: [...cart],
      total,
      paymentType,
      timestamp: Date.now(),
      receiptNumber: Math.random().toString(36).substring(2, 10).toUpperCase()
    };
    setCurrentTransaction(transaction);
    setView('receipt');
    setCart([]);
    const history = JSON.parse(localStorage.getItem('pos_history') || '[]');
    localStorage.setItem('pos_history', JSON.stringify([transaction, ...history]));
  };

  const exportToPDF = (tx: Transaction) => {
    const doc = new jsPDF({ unit: 'mm', format: [80, 150] });
    doc.setFontSize(10);
    doc.text('POS RECEIPT', 40, 10, { align: 'center' });
    doc.text(`${tx.paymentType.toUpperCase()} SALE`, 40, 15, { align: 'center' });
    doc.setFontSize(8);
    doc.text(`No: ${tx.receiptNumber}`, 5, 25);
    doc.text(`Date: ${new Date(tx.timestamp).toLocaleString()}`, 5, 30);
    doc.line(5, 35, 75, 35);
    let y = 40;
    tx.items.forEach(i => {
      doc.text(`${i.quantity}x ${i.name.substring(0, 15)}`, 5, y);
      doc.text(`$${(i.price * i.quantity).toFixed(2)}`, 75, y, { align: 'right' });
      y += 5;
    });
    doc.line(5, y + 2, 75, y + 2);
    doc.setFontSize(10);
    doc.text('TOTAL', 5, y + 10);
    doc.text(`$${tx.total.toFixed(2)}`, 75, y + 10, { align: 'right' });
    doc.save(`receipt-${tx.receiptNumber}.pdf`);
  };

  const exportHistoryToPDF = () => {
    const history = JSON.parse(localStorage.getItem('pos_history') || '[]');
    if (history.length === 0) return;

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Transaction History Report', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    const tableData = history.map((tx: Transaction) => [
      tx.receiptNumber,
      new Date(tx.timestamp).toLocaleString(),
      tx.paymentType,
      `$${tx.total.toFixed(2)}`
    ]);

    (doc as any).autoTable({
      startY: 40,
      head: [['Receipt #', 'Date & Time', 'Payment Type', 'Total Amount']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] }, // Indigo-600
    });

    const totalSales = history.reduce((sum: number, tx: Transaction) => sum + tx.total, 0);
    const finalY = (doc as any).lastAutoTable.finalY || 40;
    
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.setFont('helvetica', 'bold');
    doc.text(`Total Sales: $${totalSales.toFixed(2)}`, 14, finalY + 15);
    doc.text(`Total Transactions: ${history.length}`, 14, finalY + 22);

    doc.save(`pos-history-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans overflow-hidden">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100"><ShoppingBag size={24} /></div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Mobile POS</h1>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button onClick={() => setActiveTab('pos')} className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", activeTab === 'pos' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500")}>POS</button>
          <button onClick={() => setActiveTab('history')} className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", activeTab === 'history' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500")}>History</button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto lg:overflow-hidden p-4 lg:p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'pos' ? (
            <motion.div 
              key="pos" 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="h-full grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {view === 'catalog' && (
                <>
                  <div className="lg:col-span-7 h-[500px] lg:h-full">
                    <ProductCatalog 
                      products={products} 
                      onAddProduct={(p) => {
                        addToCart(p);
                        // Optional: Add a small vibration or sound if supported
                        if ('vibrate' in navigator) navigator.vibrate(50);
                      }} 
                      onImportCSV={ps => setProducts([...products, ...ps])} 
                    />
                  </div>
                  <div className="lg:col-span-5 h-[500px] lg:h-full">
                    <CartView 
                      items={cart} 
                      onUpdate={(id, d) => setCart(cart.map(i => i.id === id ? {...i, quantity: Math.max(0, i.quantity + d)} : i).filter(i => i.quantity > 0))} 
                      onRemove={id => setCart(cart.filter(i => i.id !== id))} 
                      onCheckout={() => {
                        setView('checkout');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }} 
                    />
                  </div>
                </>
              )}
              {view === 'checkout' && (
                <div className="lg:col-span-12 max-w-md mx-auto w-full bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
                  <button onClick={() => setView('catalog')} className="mb-6 flex items-center gap-2 text-slate-500 font-bold hover:text-slate-800"><ArrowLeft size={18} /> Back</button>
                  <h2 className="text-2xl font-black mb-2">Checkout</h2>
                  <p className="text-slate-400 mb-8">Select payment method for <span className="text-slate-900 font-bold">${cart.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2)}</span></p>
                  <div className="space-y-4">
                    {(['Cash', 'Card', 'Cheque'] as PaymentType[]).map(type => (
                      <button key={type} onClick={() => completeTransaction(type)} className="w-full p-5 flex items-center justify-between border-2 border-slate-100 rounded-2xl hover:border-indigo-600 hover:bg-indigo-50 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-slate-100 rounded-xl group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                            {type === 'Cash' ? <Banknote /> : type === 'Card' ? <CreditCard /> : <Landmark />}
                          </div>
                          <span className="font-bold text-slate-800">{type} Sale</span>
                        </div>
                        <CheckCircle2 className="text-slate-200 group-hover:text-indigo-600" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {view === 'receipt' && currentTransaction && (
                <div className="lg:col-span-12 max-w-md mx-auto w-full text-center">
                  <div className="bg-white p-10 rounded-3xl border border-slate-200 shadow-2xl">
                    <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle2 size={40} /></div>
                    <h2 className="text-3xl font-black text-slate-900 mb-2">Payment Received</h2>
                    <p className="text-slate-400 mb-8">Transaction #{currentTransaction.receiptNumber}</p>
                    <div className="flex gap-4 mb-6">
                      <button onClick={() => exportToPDF(currentTransaction)} className="flex-1 py-4 bg-slate-100 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200"><Download size={18} /> PDF</button>
                      <button onClick={() => window.print()} className="flex-1 py-4 bg-slate-100 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200"><Printer size={18} /> Print</button>
                    </div>
                    <button onClick={() => setView('catalog')} className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"><RefreshCw size={18} /> New Order</button>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-3xl mx-auto space-y-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black text-slate-900">Sales History</h2>
                {JSON.parse(localStorage.getItem('pos_history') || '[]').length > 0 && (
                  <button 
                    onClick={exportHistoryToPDF}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-[0.98]"
                  >
                    <Download size={18} />
                    Export PDF
                  </button>
                )}
              </div>
              {JSON.parse(localStorage.getItem('pos_history') || '[]').map((tx: Transaction) => (
                <div key={tx.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 font-bold">{tx.paymentType[0]}</div>
                    <div className="text-left">
                      <p className="font-bold text-slate-800">#{tx.receiptNumber}</p>
                      <p className="text-xs text-slate-400">{new Date(tx.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-slate-900">${tx.total.toFixed(2)}</p>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">{tx.paymentType}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
