# Mission 11 – Bookstore App

## Stack
- **Backend**: ASP.NET Core Web API (.NET 10) + Entity Framework Core + SQLite
- **Frontend**: React + TypeScript + Vite + Bootstrap 5

---

## Setup & Run

### 1. Backend (ASP.NET Core API)

```bash
cd Mission11.API
dotnet run
```

API will run at `https://localhost:5001` (or check the console for the exact port).

> Make sure `Bookstore.sqlite` is in the `Mission11.API/` folder (already included).

### 2. Frontend (React/Vite)

```bash
cd Mission11.frontend
npm install
npm run dev
```

Frontend will run at `http://localhost:5173`.

---

## Features
- Lists all books from the database in a Bootstrap-styled table
- **Dynamic pagination** — page links are generated based on total book count
- **Configurable page size** — user can select 5, 10, or 25 results per page
- **Sort by Title** — toggle A→Z / Z→A with a single button
- Spinner shown during loading

---

## Project Structure

```
Mission11/
├── Mission11.API/
│   ├── Controllers/
│   │   └── BooksController.cs     # GET /Books?pageNumber=&pageSize=&sortOrder=
│   ├── Data/
│   │   └── BookstoreDbContext.cs  # EF Core DbContext
│   ├── Models/
│   │   └── Book.cs                # Model matching DB schema
│   ├── Bookstore.sqlite           # Pre-populated database
│   ├── Program.cs                 # App setup, CORS, EF Core registration
│   └── appsettings.json           # Connection string
└── Mission11.frontend/
    ├── src/
    │   ├── components/
    │   │   └── BookList.tsx       # Main component (table, pagination, sort)
    │   ├── types/
    │   │   └── Book.ts            # TypeScript interface
    │   ├── App.tsx
    │   └── main.tsx               # Bootstrap import + React root
    ├── index.html
    ├── package.json
    └── vite.config.ts
```
