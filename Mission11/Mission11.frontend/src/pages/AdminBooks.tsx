import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Book } from '../types/Book';

const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:5000/Books';

// Empty book template for the add form
const emptyBook: Omit<Book, 'bookId'> = {
  title: '',
  author: '',
  publisher: '',
  isbn: '',
  classification: '',
  category: '',
  pageCount: 0,
  price: 0,
};

function AdminBooks() {
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  // Controls which form is showing: null = none, 'add' = add form, number = edit form for that bookId
  const [activeForm, setActiveForm] = useState<'add' | number | null>(null);
  const [formData, setFormData] = useState<Omit<Book, 'bookId'>>(emptyBook);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load all books (no pagination needed for admin)
  const fetchBooks = () => {
    setLoading(true);
    axios
      .get(API_BASE, { params: { pageSize: 100 } })
      .then((res) => setBooks(res.data.books))
      .catch(() => setError('Failed to load books.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // Open add form with blank fields
  const handleOpenAdd = () => {
    setFormData(emptyBook);
    setActiveForm('add');
    setError(null);
  };

  // Open edit form pre-filled with existing book data
  const handleOpenEdit = (book: Book) => {
    const { bookId, ...rest } = book;
    setFormData(rest);
    setActiveForm(bookId);
    setError(null);
  };

  const handleCancel = () => {
    setActiveForm(null);
    setError(null);
  };

  // Handle form field changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'pageCount' || name === 'price' ? Number(value) : value,
    }));
  };

  // Submit add form
  const handleAdd = async () => {
    setSaving(true);
    try {
      await axios.post(API_BASE, { ...formData, bookId: 0 });
      setActiveForm(null);
      fetchBooks();
    } catch {
      setError('Failed to add book. Please check all fields.');
    } finally {
      setSaving(false);
    }
  };

  // Submit edit form
  const handleUpdate = async (bookId: number) => {
    setSaving(true);
    try {
      await axios.put(`${API_BASE}/${bookId}`, { ...formData, bookId });
      setActiveForm(null);
      fetchBooks();
    } catch {
      setError('Failed to update book. Please check all fields.');
    } finally {
      setSaving(false);
    }
  };

  // Delete a book with confirmation
  const handleDelete = async (bookId: number, title: string) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await axios.delete(`${API_BASE}/${bookId}`);
      fetchBooks();
    } catch {
      setError('Failed to delete book.');
    }
  };

  // Reusable form for both add and edit
  const renderForm = (onSubmit: () => void, submitLabel: string) => (
    <tr className="table-warning">
      <td colSpan={9}>
        <div className="p-3">
          <h6 className="fw-bold mb-3">{submitLabel === 'Add Book' ? '➕ Add New Book' : '✏️ Edit Book'}</h6>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <div className="row g-2">
            {(['title', 'author', 'publisher', 'isbn', 'classification', 'category'] as const).map((field) => (
              <div className="col-12 col-md-4" key={field}>
                <label className="form-label text-capitalize fw-semibold mb-1">{field}</label>
                <input
                  className="form-control form-control-sm"
                  name={field}
                  value={formData[field]}
                  onChange={handleChange}
                  placeholder={field}
                />
              </div>
            ))}
            <div className="col-6 col-md-2">
              <label className="form-label fw-semibold mb-1">Pages</label>
              <input
                className="form-control form-control-sm"
                type="number"
                name="pageCount"
                value={formData.pageCount}
                onChange={handleChange}
              />
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label fw-semibold mb-1">Price ($)</label>
              <input
                className="form-control form-control-sm"
                type="number"
                step="0.01"
                name="price"
                value={formData.price}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="mt-3 d-flex gap-2">
            <button
              className="btn btn-success btn-sm"
              onClick={onSubmit}
              disabled={saving}
            >
              {saving ? 'Saving...' : submitLabel}
            </button>
            <button className="btn btn-outline-secondary btn-sm" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="container mt-4">
      {/* Header */}
      <div className="row mb-3 align-items-center">
        <div className="col">
          <h1 className="text-primary mb-0">🔧 Admin — Manage Books</h1>
          <p className="text-muted mb-0">{books.length} books in database</p>
        </div>
        <div className="col-auto d-flex gap-2">
          <button className="btn btn-success" onClick={handleOpenAdd}>
            + Add New Book
          </button>
          <button className="btn btn-outline-secondary" onClick={() => navigate('/')}>
            ← Back to Store
          </button>
        </div>
      </div>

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
                <th className="text-end">Pages</th>
                <th className="text-end">Price</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {/* Add form at top if active */}
              {activeForm === 'add' && renderForm(handleAdd, 'Add Book')}

              {books.map((book) => (
                <>
                  <tr key={book.bookId}>
                    <td className="fw-semibold">{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.publisher}</td>
                    <td><span className="font-monospace small">{book.isbn}</span></td>
                    <td>{book.classification}</td>
                    <td><span className="badge bg-secondary">{book.category}</span></td>
                    <td className="text-end">{book.pageCount.toLocaleString()}</td>
                    <td className="text-end">${book.price.toFixed(2)}</td>
                    <td className="text-center">
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleOpenEdit(book)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(book.bookId, book.title)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                  {/* Edit form appears inline below the book being edited */}
                  {activeForm === book.bookId && renderForm(() => handleUpdate(book.bookId), 'Save Changes')}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminBooks;
