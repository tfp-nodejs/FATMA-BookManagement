import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Flame,
  LayoutGrid,
  List,
  Pencil,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { deleteBook, getAllBooks, updateBook } from "../services/bookService";
import { useToast } from "../components/ToastContext";
import { useBag } from "../components/BagContext";
import BookCard, { formatPrice } from "../components/BookCard";
import BookCover from "../components/BookCover";
import BookShelfCarousel from "../components/BookShelfCarousel";
import ConfirmModal from "../components/ConfirmModal";
import QuickViewModal from "../components/QuickViewModal";
import { CatalogSkeleton, EmptyState, ErrorState } from "../components/StateFeedback";

export default function HomePage() {
  const toast = useToast();
  const { syncDeletedBook, syncUpdatedBook, addToBag } = useBag();
  const heroRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [activeFanIndex, setActiveFanIndex] = useState(0);
  const [quickViewBook, setQuickViewBook] = useState(null);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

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

  const sortedLatest = useMemo(() => {
    return [...books].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }, [books]);

  const availableBooks = useMemo(
    () => sortedLatest.filter((book) => book.isAvailable),
    [sortedLatest]
  );

  const spotlightBooks = useMemo(() => sortedLatest.slice(0, 3), [sortedLatest]);
  const heroHighlight = sortedLatest[0] || null;
  const activeFanBook = spotlightBooks[activeFanIndex] || spotlightBooks[0] || null;

  const stats = useMemo(() => {
    const total = books.length;
    const available = books.filter((b) => b.isAvailable).length;
    const avgPrice =
      total > 0
        ? books.reduce((sum, item) => sum + Number(item.price || 0), 0) / total
        : 0;
    return { total, available, avgPrice };
  }, [books]);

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
        `"${book.title}" marked as ${updated.isAvailable ? "In Stock" : "Out of Stock"}.`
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
      toast.success(response.message || `"${bookToDelete.title}" removed.`);
      setBookToDelete(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const fanOffsets = [
    { x: -115, y: 24, rotate: -11, scale: 0.9 },
    { x: 0, y: 0, rotate: 0, scale: 1.03 },
    { x: 115, y: 26, rotate: 11, scale: 0.9 },
  ];

  return (
    <div className="page">
      <section ref={heroRef} className="hero">
        <motion.img
          src="/images/hero-bookstore.jpg"
          alt=""
          className="hero__bg-photo"
          style={{ y: bgY, scale: bgScale }}
          aria-hidden="true"
        />
        <div className="hero__scrim" aria-hidden="true" />

        <div className="container container--wide hero__inner">
          <motion.div
            className="hero__content"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.span
              className="hero__eyebrow"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.4 }}
            >
              <Sparkles size={16} />
              Welcome to ReadNest
            </motion.span>

            <motion.h1
              className="hero__title"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.5 }}
            >
              Discover, collect, and manage your next great read.
            </motion.h1>

            <motion.p
              className="hero__subtitle"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.5 }}
            >
              A warm editorial home for book lovers — inspect interactive 3D
              editions, browse curated shelves, and manage your live MongoDB
              catalog effortlessly.
            </motion.p>

            <motion.div
              className="hero__actions"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.32, duration: 0.45 }}
            >
              <Link to="/books" className="btn btn--primary btn--xl btn--sheen">
                <span>Explore Catalog</span>
                <ArrowRight size={20} />
              </Link>
              <Link to="/books/new" className="btn btn--accent btn--xl btn--sheen">
                <PlusCircle size={20} />
                <span>Add New Book</span>
              </Link>
            </motion.div>

            <motion.div
              className="hero__stats"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.42, duration: 0.5 }}
            >
              <div className="stat-item">
                <strong>{loading ? "—" : stats.total}</strong>
                <span>Titles in Store</span>
              </div>
              <div className="stat-item">
                <strong>{loading ? "—" : stats.available}</strong>
                <span>Ready to Ship</span>
              </div>
              <div className="stat-item">
                <strong>{loading ? "—" : formatPrice(stats.avgPrice)}</strong>
                <span>Average Price</span>
              </div>
            </motion.div>
          </motion.div>

          <div className="hero__showcase" aria-hidden={spotlightBooks.length === 0}>
            {spotlightBooks.length > 0 ? (
              <div className="fan-stage">
                <div className="fan-stage__cards">
                  {spotlightBooks.map((book, idx) => {
                    const slotIndex =
                      spotlightBooks.length === 1
                        ? 1
                        : spotlightBooks.length === 2
                          ? idx === activeFanIndex
                            ? 1
                            : 0
                          : (idx - activeFanIndex + 4) % 3;
                    const pose = fanOffsets[slotIndex];
                    const isFocused = idx === activeFanIndex;

                    return (
                      <motion.div
                        key={book._id}
                        className={`fan-stage__card ${
                          isFocused ? "fan-stage__card--active" : ""
                        }`}
                        style={{ zIndex: isFocused ? 5 : 2 }}
                        animate={{
                          x: pose.x,
                          y: pose.y,
                          rotate: pose.rotate,
                          scale: pose.scale,
                        }}
                        whileHover={{ y: pose.y - 14, scale: pose.scale + 0.04 }}
                        transition={{ type: "spring", stiffness: 260, damping: 22 }}
                        onMouseEnter={() => setActiveFanIndex(idx)}
                        onClick={() => {
                          if (isFocused) {
                            setQuickViewBook(book);
                          } else {
                            setActiveFanIndex(idx);
                          }
                        }}
                      >
                        <BookCover
                          bookId={book._id}
                          title={book.title}
                          author={book.author}
                          size="lg"
                          isAvailable={book.isAvailable}
                          interactive3D={false}
                        />
                      </motion.div>
                    );
                  })}
                </div>

                {activeFanBook && (
                  <motion.div
                    key={activeFanBook._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="fan-stage__caption"
                  >
                    <div>
                      <strong>{activeFanBook.title}</strong>
                      <span>
                        {activeFanBook.author} • {formatPrice(activeFanBook.price)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn--accent btn--sm"
                      onClick={() => setQuickViewBook(activeFanBook)}
                    >
                      Quick View
                    </button>
                  </motion.div>
                )}
              </div>
            ) : (
              <div className="hero__placeholder-card">
                <BookMarked size={40} />
                <p>Add your first book to showcase interactive 3D editions here.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {sortedLatest.length > 0 && (
        <div className="marquee-bar" aria-label="Catalog highlights">
          <div className="marquee-track">
            {[...sortedLatest, ...sortedLatest, ...sortedLatest].map((book, idx) => (
              <Link
                key={`${book._id}-${idx}`}
                to={`/books/${book._id}`}
                className="marquee-item"
              >
                <span className="marquee-dot" />
                <strong>{book.title}</strong>
                <span>by {book.author}</span>
                <em>{formatPrice(book.price)}</em>
              </Link>
            ))}
          </div>
        </div>
      )}

      <section className="highlights">
        <div className="container container--wide highlights__grid">
          <div className="highlight-pill">
            <Truck size={20} />
            <span>Express Same-Day Dispatch</span>
          </div>
          <div className="highlight-pill">
            <ShieldCheck size={20} />
            <span>Live MongoDB Inventory Sync</span>
          </div>
          <div className="highlight-pill">
            <CheckCircle2 size={20} />
            <span>Interactive Shelf Lists &amp; 3D Editions</span>
          </div>
        </div>
      </section>

      {heroHighlight && (
        <motion.section
          className="section section--tight"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="container container--wide">
            <div className="spotlight-banner">
              <div className="spotlight-banner__cover">
                <BookCover
                  bookId={heroHighlight._id}
                  title={heroHighlight.title}
                  author={heroHighlight.author}
                  size="lg"
                  isAvailable={heroHighlight.isAvailable}
                />
              </div>

              <div className="spotlight-banner__content">
                <span className="spotlight-banner__tag">
                  <Flame size={15} />
                  Latest Arrival in Store
                </span>
                <h2>{heroHighlight.title}</h2>
                <p className="spotlight-banner__author">
                  Authored by <strong>{heroHighlight.author}</strong> •{" "}
                  <span>{formatPrice(heroHighlight.price)}</span>
                </p>

                <div className="spotlight-banner__actions">
                  {heroHighlight.isAvailable && (
                    <button
                      type="button"
                      className="btn btn--accent btn--lg btn--sheen"
                      onClick={() => {
                        addToBag(heroHighlight, true);
                        toast.success(
                          `"${heroHighlight.title}" added to your Reading Bag.`
                        );
                      }}
                    >
                      Add to Reading Bag
                    </button>
                  )}
                  <Link
                    to={`/books/${heroHighlight._id}`}
                    className="btn btn--primary btn--lg"
                  >
                    Inspect Edition
                    <ArrowRight size={18} />
                  </Link>
                  <Link
                    to={`/books/${heroHighlight._id}/edit`}
                    className="btn btn--outline btn--lg"
                  >
                    <Pencil size={17} />
                    Edit Book
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {!loading && !error && sortedLatest.length > 0 && (
        <BookShelfCarousel
          eyebrow="Horizontal Shelf"
          title="Fresh on the Shelf"
          books={sortedLatest}
          onQuickView={setQuickViewBook}
          onDeleteRequest={setBookToDelete}
          onToggleAvailability={handleToggleAvailability}
          updatingId={updatingId}
        />
      )}

      <section className="section">
        <div className="container container--wide">
          <div className="section__header">
            <div>
              <p className="section__eyebrow">Storefront Directory</p>
              <h2 className="section__title">Browse All Featured Editions</h2>
            </div>

            <div className="section__header-actions">
              <div className="view-switcher" role="group" aria-label="View layout">
                <button
                  type="button"
                  className={`view-switcher__btn ${
                    viewMode === "list" ? "view-switcher__btn--active" : ""
                  }`}
                  onClick={() => setViewMode("list")}
                >
                  <List size={18} />
                  <span>List View</span>
                </button>
                <button
                  type="button"
                  className={`view-switcher__btn ${
                    viewMode === "grid" ? "view-switcher__btn--active" : ""
                  }`}
                  onClick={() => setViewMode("grid")}
                >
                  <LayoutGrid size={18} />
                  <span>Grid View</span>
                </button>
              </div>

              <Link to="/books/new" className="btn btn--accent btn--sheen">
                <PlusCircle size={18} />
                <span>Add Book</span>
              </Link>
              <Link to="/books" className="btn btn--ghost">
                Full Catalog
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>

          {loading ? (
            <CatalogSkeleton count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadBooks} />
          ) : sortedLatest.length === 0 ? (
            <EmptyState
              title="Your bookstore shelf is empty"
              message="Start building your collection by adding the first book to MongoDB."
            />
          ) : viewMode === "list" ? (
            <div className="books-list">
              {sortedLatest.map((book, idx) => (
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
              {sortedLatest.map((book, idx) => (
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
      </section>

      {!loading && !error && availableBooks.length > 0 && (
        <BookShelfCarousel
          eyebrow="Ready for Immediate Dispatch"
          title="In Stock & Trending Now"
          books={availableBooks}
          onQuickView={setQuickViewBook}
          onDeleteRequest={setBookToDelete}
          onToggleAvailability={handleToggleAvailability}
          updatingId={updatingId}
        />
      )}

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
