import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Book } from '../types/Book';

// Shape of a single item in the cart
export interface CartItem {
  book: Book;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (book: Book) => void;
  removeFromCart: (bookId: number) => void;
  updateQuantity: (bookId: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const SESSION_KEY = 'bookstore_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  // Load cart from sessionStorage on first render so it persists across navigation
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const stored = sessionStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  // Keep sessionStorage in sync on every cart change
  useEffect(() => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  // Add a book to the cart, or increment quantity if already present
  const addToCart = (book: Book) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.book.bookId === book.bookId);
      if (existing) {
        return prev.map((item) =>
          item.book.bookId === book.bookId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { book, quantity: 1 }];
    });
  };

  // Remove a book from the cart entirely
  const removeFromCart = (bookId: number) => {
    setCartItems((prev) => prev.filter((item) => item.book.bookId !== bookId));
  };

  // Update quantity for a specific book (removes if quantity drops to 0)
  const updateQuantity = (bookId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(bookId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.book.bookId === bookId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCartItems([]);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.book.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Custom hook for easy cart access
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
