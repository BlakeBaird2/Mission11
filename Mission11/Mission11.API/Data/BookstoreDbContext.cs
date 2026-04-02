using Microsoft.EntityFrameworkCore;
using Mission11.API.Models;

namespace Mission11.API.Data;

/// <summary>
/// Entity Framework Core context for the Bookstore SQLite database.
/// </summary>
public class BookstoreDbContext : DbContext
{
    public BookstoreDbContext(DbContextOptions<BookstoreDbContext> options)
        : base(options) { }

    public DbSet<Book> Books { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Map the model to the "Books" table and set primary key column name
        modelBuilder.Entity<Book>(entity =>
        {
            entity.ToTable("Books");
            entity.HasKey(b => b.BookId);
            entity.Property(b => b.BookId).HasColumnName("BookID");
        });
    }
}
