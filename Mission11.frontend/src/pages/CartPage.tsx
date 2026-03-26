import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function CartPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice } = useCart();

  // Retrieve the browsing state passed from BookList so we can return to the same page
  const bookListState = location.state as {
    pageNumber?: number;
    pageSize?: number;
    sortOrder?: string;
    category?: string;
  } | null;

  const handleContinueShopping = () => {
    // Navigate back to book list, restoring exact page/filter state
    navigate('/', { state: bookListState });
  };

  return (
    <div className="container mt-4">
      <div className="row mb-3 align-items-center">
        <div className="col">
          <h1 className="text-primary">🛒 Your Cart</h1>
        </div>
        <div className="col-auto">
          <button className="btn btn-outline-primary" onClick={handleContinueShopping}>
            ← Continue Shopping
          </button>
        </div>
      </div>

      {cartItems.length === 0 ? (
        /* Empty cart — Bootstrap Alert (Bootstrap NEW Feature #2) */
        <div className="alert alert-info d-flex align-items-center gap-2" role="alert">
          <span style={{ fontSize: '1.5rem' }}>📭</span>
          <div>
            Your cart is empty.{' '}
            <button
              className="alert-link btn btn-link p-0"
              onClick={handleContinueShopping}
            >
              Browse books
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Cart line items table */}
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-primary">
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th className="text-end">Unit Price</th>
                  <th className="text-center">Quantity</th>
                  <th className="text-end">Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cartItems.map(({ book, quantity }) => (
                  <tr key={book.bookId}>
                    <td className="fw-semibold">{book.title}</td>
                    <td>{book.author}</td>
                    <td className="text-end">${book.price.toFixed(2)}</td>
                    <td className="text-center" style={{ width: '130px' }}>
                      {/* Quantity controls */}
                      <div className="input-group input-group-sm justify-content-center">
                        <button
                          className="btn btn-outline-secondary"
                          onClick={() => updateQuantity(book.bookId, quantity - 1)}
                        >
                          −
                        </button>
                        <span className="input-group-text bg-white">{quantity}</span>
                        <button
                          className="btn btn-outline-secondary"
                          onClick={() => updateQuantity(book.bookId, quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="text-end">${(book.price * quantity).toFixed(2)}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeFromCart(book.bookId)}
                        title="Remove from cart"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Order summary */}
          <div className="row justify-content-end">
            <div className="col-12 col-md-4">
              <div className="card shadow-sm">
                <div className="card-header bg-primary text-white fw-semibold">
                  Order Summary
                </div>
                <ul className="list-group list-group-flush">
                  <li className="list-group-item d-flex justify-content-between">
                    <span>Total Items</span>
                    <strong>{totalItems}</strong>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span>Total Price</span>
                    <strong>${totalPrice.toFixed(2)}</strong>
                  </li>
                </ul>
                <div className="card-body d-flex gap-2">
                  <button
                    className="btn btn-outline-danger btn-sm flex-fill"
                    onClick={clearCart}
                  >
                    Clear Cart
                  </button>
                  <button className="btn btn-success btn-sm flex-fill">
                    Checkout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default CartPage;
