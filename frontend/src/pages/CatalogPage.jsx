import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  LayoutGrid,
  List,
  PlusCircle,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { deleteBook, getAllBooks, updateBook } from "../services/bookService";
import { useToast } from "../components/ToastContext";
import { useBag } from "../components/BagContext";
import BookCard from "../components/BookCard";
import ConfirmModal from "../components/ConfirmModal";
import QuickViewModal from "../components/QuickViewModal";
import { CatalogSkeleton, EmptyState, ErrorState } from "../components/StateFeedback";

export default function CatalogPage() {
  const toast = useToast();
  const { syncDeletedBook, syncUpdatedBook } = useBag();
  const [searchParams, setSearchParams] = useSearchParams();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [quickViewBook, setQuickViewBook] = useState(null);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const query = searchParams.get("q") || "";
  const availabilityFilter = searchParams.get("availability") || "all";
  const sortBy = searchParams.get("sort") || "newest";

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "all" || value === "newest") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const loadBooks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllBooks();
      setBooks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const filteredBooks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = books.filter((book) => {
      const matchesSearch =
        !normalizedQuery ||
        book.title?.toLowerCase().includes(normalizedQuery) ||
        book.author?.toLowerCase().includes(normalizedQuery);

      const matchesAvailability =
        availabilityFilter === "all" ||
        (availabilityFilter === "available" && book.isAvailable) ||
        (availabilityFilter === "unavailable" && !book.isAvailable);

      return matchesSearch && matchesAvailability;
    });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return Number(a.price) - Number(b.price);
        case "price-desc":
          return Number(b.price) - Number(a.price);
        case "title-asc":
          return (a.title || "").localeCompare(b.title || "");
        case "newest":
        default:
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
    });
  }, [books, query, availabilityFilter, sortBy]);

  const handleToggleAvailability = async (book) => {
    setUpdatingId(book._id);
    try {
      const response = await updateBook(book._id, {
        isAvailable: !book.isAvailable,
      });
      const updated = response.book || { ...book, isAvailable: !book.isAvailable };
      setBooks((prev) => prev.map((item) => (item._id === book._id ? updated : item)));
      if (quickViewBook?._id === book._id) setQuickViewBook(updated);
      syncUpdatedBook(updated);
      toast.success(
        `"${book.title}" is now ${updated.isAvailable ? "In Stock" : "Out of Stock"}.`
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingId("");
    }
  };

  const handleConfirmDelete = async () => {
    if (!bookToDelete) return;
    setDeleting(true);
    try {
      const response = await deleteBook(bookToDelete._id);
      setBooks((prev) => prev.filter((item) => item._id !== bookToDelete._id));
      syncDeletedBook(bookToDelete._id);
      toast.success(response.message || `"${bookToDelete.title}" deleted.`);
      setBookToDelete(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = Boolean(query.trim()) || availabilityFilter !== "all";

  return (
    <div className="page section">
      <div className="container container--wide">
        <div className="page-header">
          <div>
            <p className="section__eyebrow">Complete Inventory</p>
            <h1 className="page-header__title">Book Catalog</h1>
            <p className="page-header__subtitle">
              Switch between spacious List rows or 3D Grid cards, filter by stock,
              and manage every book live in MongoDB.
            </p>
          </div>
          <Link to="/books/new" className="btn btn--accent btn--lg btn--sheen">
            <PlusCircle size={19} />
            <span>Add New Book</span>
          </Link>
        </div>

        <div className="catalog-toolbar">
          <div className="catalog-toolbar__search">
            <Search size={19} className="catalog-toolbar__search-icon" />
            <input
              type="search"
              value={query}
              onChange={(e) => updateParam("q", e.target.value)}
              placeholder="Filter by book title or author..."
              aria-label="Filter books by title or author"
            />
            {query && (
              <button
                type="button"
                className="catalog-toolbar__clear"
                onClick={() => updateParam("q", "")}
                aria-label="Clear search query"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="catalog-toolbar__filters">
            <div className="filter-pills" role="group" aria-label="Availability filter">
              {[
                { key: "all", label: "All" },
                { key: "available", label: "In Stock" },
                { key: "unavailable", label: "Out of Stock" },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className={`filter-pill ${
                    availabilityFilter === option.key ? "filter-pill--active" : ""
                  }`}
                  onClick={() => updateParam("availability", option.key)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="sort-select">
              <SlidersHorizontal size={16} />
              <select
                value={sortBy}
                onChange={(e) => updateParam("sort", e.target.value)}
                aria-label="Sort books"
              >
                <option value="newest">Newest First</option>
                <option value="title-asc">Title: A to Z</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            <div className="view-switcher" role="group" aria-label="View mode">
              <button
                type="button"
                className={`view-switcher__btn ${
                  viewMode === "grid" ? "view-switcher__btn--active" : ""
                }`}
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
              >
                <LayoutGrid size={17} />
                <span>Grid</span>
              </button>
              <button
                type="button"
                className={`view-switcher__btn ${
                  viewMode === "list" ? "view-switcher__btn--active" : ""
                }`}
                onClick={() => setViewMode("list")}
                aria-label="List view"
              >
                <List size={17} />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {!loading && !error && (
          <div className="catalog-meta">
            <span>
              Showing <strong>{filteredBooks.length}</strong> of{" "}
              <strong>{books.length}</strong> {books.length === 1 ? "book" : "books"}
            </span>
            {hasActiveFilters && (
              <button type="button" className="link-btn" onClick={resetFilters}>
                Reset filters
              </button>
            )}
          </div>
        )}

        {loading ? (
          <CatalogSkeleton count={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadBooks} />
        ) : filteredBooks.length === 0 ? (
          <EmptyState
            title={
              hasActiveFilters
                ? "No matching books found"
                : "No books in catalog yet"
            }
            message={
              hasActiveFilters
                ? "Try adjusting your search keywords or availability filter."
                : "Add your first title to start building your bookstore catalog."
            }
            onReset={hasActiveFilters ? resetFilters : undefined}
          />
        ) : viewMode === "list" ? (
          <div className="books-list">
            {filteredBooks.map((book, idx) => (
              <BookCard
                key={book._id}
                book={book}
                index={idx}
                variant="list"
                onQuickView={setQuickViewBook}
                onDeleteRequest={setBookToDelete}
                onToggleAvailability={handleToggleAvailability}
                isUpdating={updatingId === book._id}
              />
            ))}
          </div>
        ) : (
          <div className="books-grid">
            {filteredBooks.map((book, idx) => (
              <BookCard
                key={book._id}
                book={book}
                index={idx}
                variant="grid"
                onQuickView={setQuickViewBook}
                onDeleteRequest={setBookToDelete}
                onToggleAvailability={handleToggleAvailability}
                isUpdating={updatingId === book._id}
              />
            ))}
          </div>
        )}
      </div>

      <QuickViewModal
        book={quickViewBook}
        onClose={() => setQuickViewBook(null)}
        onToggleAvailability={handleToggleAvailability}
        onDeleteRequest={setBookToDelete}
        isUpdating={Boolean(quickViewBook && updatingId === quickViewBook._id)}
      />

      <ConfirmModal
        isOpen={Boolean(bookToDelete)}
        title="Delete Book"
        description={
          bookToDelete
            ? `Are you sure you want to permanently remove "${bookToDelete.title}" by ${bookToDelete.author}?`
            : ""
        }
        confirmLabel="Delete Book"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setBookToDelete(null)}
      />
    </div>
  );
}
