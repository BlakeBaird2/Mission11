# Mission 11 & 12 – Bookstore App

## Stack
- **Backend**: ASP.NET Core Web API (.NET 10) + Entity Framework Core + SQLite
- **Frontend**: React + TypeScript + Vite + Bootstrap 5 + React Router

---

## Setup & Run

### 1. Backend
```bash
cd Mission11.API
dotnet run
```
Check the terminal for the port (usually http://localhost:5000). Update `Mission11.frontend/.env` if needed.

### 2. Frontend
```bash
cd Mission11.frontend
npm install
npm run dev
```
Visit `http://localhost:5173`

---

## Mission 12 Features
- **Category filter** — sidebar with clickable categories; pagination adjusts to filtered results
- **Shopping cart** — persists across navigation via sessionStorage
- **Cart page** — line items with quantity controls, subtotal per item, order total
- **Cart summary** on home page showing item count and total price
- **Continue Shopping** — returns user to exact page/category/sort they were on
- **Bootstrap Grid** — two-column layout (sidebar + main content area)

---

## Bootstrap Learning Suite Comment (COPY THIS)

> **Two new Bootstrap features used:**
> 1. **Toast** (`toast show` classes) — appears in the top-right corner when a book is added to the cart. Located in `BookList.tsx`.
> 2. **Alert** (`alert alert-info`) — shown on the Cart page when the cart is empty. Located in `CartPage.tsx`.

---

## Project Structure
```
Mission11/
├── Mission11.API/
│   ├── Controllers/BooksController.cs   # GET /Books (filter, paginate, sort) + GET /Books/Categories
│   ├── Data/BookstoreDbContext.cs
│   ├── Models/Book.cs
│   ├── Bookstore.sqlite
│   └── Program.cs
└── Mission11.frontend/
    └── src/
        ├── components/BookList.tsx       # Main page: table, filter, pagination, cart summary, toast
        ├── context/CartContext.tsx       # Cart state with sessionStorage persistence
        ├── pages/CartPage.tsx            # Cart page: line items, qty controls, subtotal, total
        ├── types/Book.ts
        ├── App.tsx                       # React Router setup
        └── main.tsx
```
