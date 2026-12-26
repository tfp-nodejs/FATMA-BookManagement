import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Hash,
  Pencil,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { deleteBook, getBookById, updateBook } from "../services/bookService";
import { useToast } from "../components/ToastContext";
import { useBag } from "../components/BagContext";
import BookCover from "../components/BookCover";
import { splitPriceParts } from "../components/BookCard";
import ConfirmModal from "../components/ConfirmModal";
import { DetailsSkeleton, ErrorState } from "../components/StateFeedback";

function formatDate(dateString) {
  if (!dateString) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(dateString));
}

export default function BookDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { addToBag, syncDeletedBook, syncUpdatedBook } = useBag();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toggling, setToggling] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadBook = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getBookById(id);
      setBook(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBook();
  }, [loadBook]);

  const handleToggleAvailability = async () => {
    if (!book) return;
    setToggling(true);
    try {
      const response = await updateBook(book._id, {
        isAvailable: !book.isAvailable,
      });
      const updated = response.book || {
        ...book,
        isAvailable: !book.isAvailable,
      };
      setBook(updated);
      syncUpdatedBook(updated);
      toast.success(
        `Availability updated to ${updated.isAvailable ? "In Stock" : "Out of Stock"}.`
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToggling(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!book) return;
    setDeleting(true);
    try {
      const response = await deleteBook(book._id);
      syncDeletedBook(book._id);
      toast.success(response.message || "Book deleted successfully.");
      navigate("/books", { replace: true });
    } catch (err) {
      toast.error(err.message);
      setDeleting(false);
    }
  };

  const priceParts = book ? splitPriceParts(book.price) : { whole: "0", cents: "00" };

  return (
    <div className="page section">
      <div className="container container--wide">
        <div className="breadcrumb-row">
          <Link to="/books" className="back-link">
            <ArrowLeft size={16} />
            Back to Catalog
          </Link>
        </div>

        {loading ? (
          <DetailsSkeleton />
        ) : error ? (
          <ErrorState
            title="Could not load book"
            message={error}
            onRetry={loadBook}
          />
        ) : book ? (
          <div className="details-card">
            <div className="details-card__cover-col">
              <BookCover
                bookId={book._id}
                title={book.title}
                author={book.author}
                size="xl"
                isAvailable={book.isAvailable}
              />
            </div>

            <div className="details-card__info-col">
              <div className="details-card__badges">
                <span
                  className={`status-pill ${
                    book.isAvailable
                      ? "status-pill--available"
                      : "status-pill--unavailable"
                  }`}
                >
                  <span className="status-pill__dot" />
                  {book.isAvailable ? "In Stock • Ready to Ship" : "Currently Unavailable"}
                </span>
                <span className="edition-tag">Hardcover Edition</span>
              </div>

              <h1 className="details-card__title">{book.title}</h1>
              <p className="details-card__author">
                by <strong>{book.author}</strong>
              </p>

              <div className="details-card__price-box">
                <div className="amazon-price amazon-price--xl">
                  <span className="amazon-price__symbol">$</span>
                  <span className="amazon-price__whole">{priceParts.whole}</span>
                  <span className="amazon-price__cents">{priceParts.cents}</span>
                </div>
                <div className="details-card__perks">
                  <span>
                    <Truck size={15} />{" "}
                    {book.isAvailable ? "Eligible for Express Dispatch" : "Restocking Soon"}
                  </span>
                  <span>
                    <ShieldCheck size={15} /> Verified Catalog Entry
                  </span>
                </div>
              </div>

              <div className="details-card__actions">
                <button
                  type="button"
                  className="btn btn--accent btn--lg btn--sheen"
                  disabled={!book.isAvailable}
                  onClick={() => {
                    addToBag(book, true);
                    toast.success(`"${book.title}" added to your Reading Bag.`);
                  }}
                >
                  <ShoppingBag size={18} />
                  <span>
                    {book.isAvailable ? "Add to Reading Bag" : "Out of Stock"}
                  </span>
                </button>

                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={handleToggleAvailability}
                  disabled={toggling}
                >
                  <RefreshCw size={16} className={toggling ? "spin" : ""} />
                  <span>
                    {toggling
                      ? "Updating..."
                      : book.isAvailable
                        ? "Mark Out of Stock"
                        : "Restock Now"}
                  </span>
                </button>

                <Link to={`/books/${book._id}/edit`} className="btn btn--outline">
                  <Pencil size={16} />
                  <span>Edit Book</span>
                </Link>

                <button
                  type="button"
                  className="btn btn--danger-outline"
                  onClick={() => setConfirmOpen(true)}
                >
                  <Trash2 size={16} />
                  <span>Delete</span>
                </button>
              </div>

              <dl className="details-meta-grid">
                <div className="details-meta-item">
                  <dt>
                    <Calendar size={14} /> Added to Catalog
                  </dt>
                  <dd>{formatDate(book.createdAt)}</dd>
                </div>
                <div className="details-meta-item">
                  <dt>
                    <Calendar size={14} /> Last Updated
                  </dt>
                  <dd>{formatDate(book.updatedAt)}</dd>
                </div>
                <div className="details-meta-item details-meta-item--wide">
                  <dt>
                    <Hash size={14} /> Catalog ID
                  </dt>
                  <dd className="mono">{book._id}</dd>
                </div>
              </dl>
            </div>
          </div>
        ) : null}
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete Book"
        description={
          book
            ? `Are you sure you want to permanently remove "${book.title}" by ${book.author}? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Book"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
