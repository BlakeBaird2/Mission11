import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Book } from '../types/Book';
import { useCart } from '../context/CartContext';

// Update the port in .env (VITE_API_BASE) to match your dotnet run output
const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:5000/Books';

function BookList() {
  const navigate = useNavigate();
  const location = useLocation();

  // Restore state when user returns via "Continue Shopping"
  const savedState = location.state as {
    pageNumber?: number;
    pageSize?: number;
    sortOrder?: 'asc' | 'desc';
    selectedCategory?: string;
  } | null;

  const [books, setBooks] = useState<Book[]>([]);
  const [totalBooks, setTotalBooks] = useState(0);
  const [pageNumber, setPageNumber] = useState(savedState?.pageNumber ?? 1);
  const [pageSize, setPageSize] = useState(savedState?.pageSize ?? 5);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(savedState?.sortOrder ?? 'asc');
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(savedState?.selectedCategory ?? '');
  const [loading, setLoading] = useState(true);

  // Toast state — Bootstrap new feature #1
  const [toastBook, setToastBook] = useState<string>('');
  const [showToast, setShowToast] = useState(false);

  // Offcanvas ref — Bootstrap new feature #2
  const offcanvasRef = useRef<HTMLDivElement>(null);

  const { cartItems, addToCart, totalItems, totalPrice } = useCart();

  // Fetch categories once on mount
  useEffect(() => {
    axios
      .get(`${API_BASE}/Categories`)
      .then((res) => setCategories(res.data))
      .catch((err) => console.error('Error fetching categories:', err));
  }, []);

  // Fetch books whenever page, size, sort, or category changes
  useEffect(() => {
    setLoading(true);
    axios
      .get(API_BASE, {
        params: {
          pageNumber,
          pageSize,
          sortOrder,
          category: selectedCategory || undefined,
        },
      })
      .then((res) => {
        setBooks(res.data.books);
        setTotalBooks(res.data.totalBooks);
      })
      .catch((err) => console.error('Error fetching books:', err))
      .finally(() => setLoading(false));
  }, [pageNumber, pageSize, sortOrder, selectedCategory]);

  const totalPages = Math.ceil(totalBooks / pageSize);

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPageNumber(1);
  };

  const handleSortToggle = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    setPageNumber(1);
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setPageNumber(1);
  };

  // Add book to cart and show toast notification
  const handleAddToCart = (book: Book) => {
    addToCart(book);
    setToastBook(book.title);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Navigate to cart page, passing current browsing state for "Continue Shopping"
  const handleGoToCart = () => {
    navigate('/cart', {
      state: { pageNumber, pageSize, sortOrder, selectedCategory },
    });
  };

  return (
    <div className="container-fluid py-4">

      {/* Toast notification — Bootstrap new feature #1 */}
      <div
        className="toast-container position-fixed bottom-0 end-0 p-3"
        style={{ zIndex: 1100 }}
      >
        <div
          className={`toast align-items-center text-bg-success border-0 ${showToast ? 'show' : ''}`}
          role="alert"
        >
          <div className="d-flex">
            <div className="toast-body">
              🛒 <strong>{toastBook}</strong> added to cart!
            </div>
            <button
              type="button"
              className="btn-close btn-close-white me-2 m-auto"
              onClick={() => setShowToast(false)}
            />
          </div>
        </div>
      </div>

      {/* Offcanvas cart sidebar — Bootstrap new feature #2 */}
      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="cartOffcanvas"
        ref={offcanvasRef}
        aria-labelledby="cartOffcanvasLabel"
      >
        <div className="offcanvas-header bg-primary text-white">
          <h5 className="offcanvas-title" id="cartOffcanvasLabel">🛒 Cart Preview</h5>
          <button type="button" className="btn-close btn-close-white" data-bs-dismiss="offcanvas" />
        </div>
        <div className="offcanvas-body">
          {cartItems.length === 0 ? (
            <p className="text-muted">Your cart is empty.</p>
          ) : (
            <>
              {cartItems.map((item) => (
                <div
                  key={item.book.bookId}
                  className="d-flex justify-content-between mb-2 border-bottom pb-2"
                >
                  <div>
                    <div className="fw-semibold small">{item.book.title}</div>
                    <div className="text-muted small">Qty: {item.quantity}</div>
                  </div>
                  <div className="fw-semibold">${(item.book.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
              <div className="d-flex justify-content-between fw-bold mt-3">
                <span>Total:</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <button
                className="btn btn-primary w-100 mt-3"
                data-bs-dismiss="offcanvas"
                onClick={handleGoToCart}
              >
                View Full Cart
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bootstrap Grid layout */}
      <div className="row">

        {/* Sidebar: category filter */}
        <div className="col-12 col-md-2 mb-3">
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white fw-semibold">
              Categories
            </div>
            <div className="card-body p-2">
              <button
                className={`btn btn-sm w-100 mb-1 ${selectedCategory === '' ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => handleCategorySelect('')}
              >
                All Books
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`btn btn-sm w-100 mb-1 ${selectedCategory === cat ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => handleCategorySelect(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main content area */}
        <div className="col-12 col-md-10">

          {/* Header row */}
          <div className="row align-items-center mb-3">
            <div className="col">
              <h1 className="text-primary mb-0">📚 Hilton's Bookstore</h1>
              <p className="text-muted mb-0 small">
                {selectedCategory ? `Category: ${selectedCategory} — ` : ''}
                {totalBooks} books, page {pageNumber} of {totalPages || 1}
              </p>
            </div>

            {/* Cart summary with badge and offcanvas trigger */}
            <div className="col-auto d-flex gap-2">
              <button
                className="btn btn-outline-primary position-relative"
                data-bs-toggle="offcanvas"
                data-bs-target="#cartOffcanvas"
              >
                🛒 Cart
                {totalItems > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {totalItems}
                  </span>
                )}
              </button>
              <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate('/adminbooks')}>
                🔧 Admin
              </button>
              <button className="btn btn-primary" onClick={handleGoToCart}>
                View Cart — ${totalPrice.toFixed(2)}
              </button>
            </div>
          </div>

          {/* Controls row */}
          <div className="row align-items-center mb-3 g-2">
            <div className="col-auto">
              <button
                className="btn btn-outline-primary btn-sm"
                onClick={handleSortToggle}
              >
                Sort by Title {sortOrder === 'asc' ? '↑ A–Z' : '↓ Z–A'}
              </button>
            </div>
            <div className="col-auto d-flex align-items-center gap-2">
              <label htmlFor="pageSizeSelect" className="mb-0 fw-semibold small">
                Results per page:
              </label>
              <select
                id="pageSizeSelect"
                className="form-select form-select-sm w-auto"
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
              </select>
            </div>
          </div>

          {/* Book table */}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-bordered table-hover align-middle">
                <thead className="table-primary">
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Publisher</th>
                    <th>ISBN</th>
                    <th>Classification</th>
                    <th>Category</th>
                    <th>Pages</th>
                    <th>Price</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book) => (
                    <tr key={book.bookId}>
                      <td className="fw-semibold">{book.title}</td>
                      <td>{book.author}</td>
                      <td>{book.publisher}</td>
                      <td><span className="font-monospace small">{book.isbn}</span></td>
                      <td>{book.classification}</td>
                      <td><span className="badge bg-secondary">{book.category}</span></td>
                      <td className="text-end">{book.pageCount.toLocaleString()}</td>
                      <td className="text-end">${book.price.toFixed(2)}</td>
                      <td>
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleAddToCart(book)}
                        >
                          + Cart
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Dynamic pagination */}
          <nav aria-label="Book pagination">
            <ul className="pagination justify-content-center flex-wrap">
              <li className={`page-item ${pageNumber === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPageNumber((p) => p - 1)}>
                  &laquo; Prev
                </button>
              </li>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <li key={page} className={`page-item ${page === pageNumber ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => setPageNumber(page)}>
                    {page}
                  </button>
                </li>
              ))}
              <li className={`page-item ${pageNumber === totalPages || totalPages === 0 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPageNumber((p) => p + 1)}>
                  Next &raquo;
                </button>
              </li>
            </ul>
          </nav>

        </div>
      </div>
    </div>
  );
}

export default BookList;
