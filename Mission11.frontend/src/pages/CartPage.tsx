import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function CartPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Retrieve the browsing state passed from BookList for "Continue Shopping"
  const bookListState = location.state as {
    pageNumber?: number;
    pageSize?: number;
    sortOrder?: 'asc' | 'desc';
    selectedCategory?: string;
  } | null;

  const { cartItems, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();

  // Return user to the exact page and category they left
  const handleContinueShopping = () => {
    navigate('/', { state: bookListState });
  };

  return (
    <div className="container py-4">

      {/* Header */}
      <div className="row align-items-center mb-4">
        <div className="col">
          <h1 className="text-primary">🛒 Your Cart</h1>
        </div>
        <div className="col-auto">
          <button
            className="btn btn-outline-primary"
            onClick={handleContinueShopping}
          >
            &larr; Continue Shopping
          </button>
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted fs-5">Your cart is empty.</p>
          <button className="btn btn-primary" onClick={handleContinueShopping}>
            Browse Books
          </button>
        </div>
      ) : (
        <div className="row">

          {/* Cart items table */}
          <div className="col-12 col-lg-8">
            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle">
                <thead className="table-primary">
                  <tr>
                    <th>Title</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.map((item) => (
                    <tr key={item.book.bookId}>
                      <td>
                        <div className="fw-semibold">{item.book.title}</div>
                        <div className="text-muted small">{item.book.author}</div>
                      </td>
                      <td>${item.book.price.toFixed(2)}</td>
                      <td style={{ width: '130px' }}>
                        <div className="input-group input-group-sm">
                          <button
                            className="btn btn-outline-secondary"
                            onClick={() => updateQuantity(item.book.bookId, item.quantity - 1)}
                          >
                            −
                          </button>
                          <input
                            type="number"
                            className="form-control text-center"
                            value={item.quantity}
                            min={1}
                            onChange={(e) =>
                              updateQuantity(item.book.bookId, parseInt(e.target.value) || 1)
                            }
                          />
                          <button
                            className="btn btn-outline-secondary"
                            onClick={() => updateQuantity(item.book.bookId, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="fw-semibold">
                        ${(item.book.price * item.quantity).toFixed(2)}
                      </td>
                      <td>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => removeFromCart(item.book.bookId)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              className="btn btn-outline-danger btn-sm"
              onClick={clearCart}
            >
              Clear Cart
            </button>
          </div>

          {/* Order summary card */}
          <div className="col-12 col-lg-4 mt-4 mt-lg-0">
            <div className="card shadow-sm">
              <div className="card-header bg-primary text-white fw-semibold">
                Order Summary
              </div>
              <div className="card-body">
                {cartItems.map((item) => (
                  <div key={item.book.bookId} className="d-flex justify-content-between mb-1 small">
                    <span>{item.book.title} × {item.quantity}</span>
                    <span>${(item.book.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <hr />
                <div className="d-flex justify-content-between fw-bold fs-5">
                  <span>Total:</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <button className="btn btn-success w-100 mt-3">
                  Proceed to Checkout
                </button>
                <button
                  className="btn btn-outline-primary w-100 mt-2"
                  onClick={handleContinueShopping}
                >
                  &larr; Continue Shopping
                </button>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

export default CartPage;
