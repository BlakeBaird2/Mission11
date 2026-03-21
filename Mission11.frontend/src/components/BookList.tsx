import { useEffect, useState } from 'react';
import axios from 'axios';
import { Book } from '../types/Book';

// Update the port in .env (VITE_API_BASE) to match your dotnet run output
const API_BASE = import.meta.env.VITE_API_BASE ?? 'https://localhost:7001/Books';

function BookList() {
  // State for books and pagination
  const [books, setBooks] = useState<Book[]>([]);
  const [totalBooks, setTotalBooks] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [loading, setLoading] = useState(true);

  // Fetch books whenever page, size, or sort changes
  useEffect(() => {
    setLoading(true);
    axios
      .get(API_BASE, {
        params: { pageNumber, pageSize, sortOrder },
      })
      .then((res) => {
        setBooks(res.data.books);
        setTotalBooks(res.data.totalBooks);
      })
      .catch((err) => console.error('Error fetching books:', err))
      .finally(() => setLoading(false));
  }, [pageNumber, pageSize, sortOrder]);

  // Dynamically calculate the total number of pages
  const totalPages = Math.ceil(totalBooks / pageSize);

  // Reset to page 1 when page size or sort changes
  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPageNumber(1);
  };

  const handleSortToggle = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    setPageNumber(1);
  };

  return (
    <div className="container mt-4">
      <h1 className="mb-1 text-primary">📚 Hilton's Bookstore</h1>
      <p className="text-muted mb-4">
        Showing {totalBooks} books — page {pageNumber} of {totalPages}
      </p>

      {/* Controls row */}
      <div className="d-flex align-items-center gap-3 mb-3 flex-wrap">
        {/* Sort button */}
        <button
          className="btn btn-outline-primary btn-sm"
          onClick={handleSortToggle}
          title="Toggle sort direction by title"
        >
          Sort by Title {sortOrder === 'asc' ? '↑ A–Z' : '↓ Z–A'}
        </button>

        {/* Results per page selector */}
        <div className="d-flex align-items-center gap-2">
          <label htmlFor="pageSizeSelect" className="mb-0 fw-semibold">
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
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.bookId}>
                  <td className="fw-semibold">{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.publisher}</td>
                  <td>
                    <span className="font-monospace small">{book.isbn}</span>
                  </td>
                  <td>{book.classification}</td>
                  <td>
                    <span className="badge bg-secondary">{book.category}</span>
                  </td>
                  <td className="text-end">{book.pageCount.toLocaleString()}</td>
                  <td className="text-end">${book.price.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Dynamic pagination links */}
      <nav aria-label="Book pagination">
        <ul className="pagination justify-content-center flex-wrap">
          {/* Previous button */}
          <li className={`page-item ${pageNumber === 1 ? 'disabled' : ''}`}>
            <button
              className="page-link"
              onClick={() => setPageNumber((p) => p - 1)}
              disabled={pageNumber === 1}
            >
              &laquo; Prev
            </button>
          </li>

          {/* Dynamically generated page number buttons */}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <li
              key={page}
              className={`page-item ${page === pageNumber ? 'active' : ''}`}
            >
              <button
                className="page-link"
                onClick={() => setPageNumber(page)}
              >
                {page}
              </button>
            </li>
          ))}

          {/* Next button */}
          <li className={`page-item ${pageNumber === totalPages ? 'disabled' : ''}`}>
            <button
              className="page-link"
              onClick={() => setPageNumber((p) => p + 1)}
              disabled={pageNumber === totalPages}
            >
              Next &raquo;
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export default BookList;
