export type PaymentType = 'Cash' | 'Card' | 'Cheque';

export interface Product {
  id: string;
  barcode: string;
  name: string;
  price: number;
  category?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Transaction {
  id: string;
  items: CartItem[];
  total: number;
  paymentType: PaymentType;
  timestamp: number;
  receiptNumber: string;
}
