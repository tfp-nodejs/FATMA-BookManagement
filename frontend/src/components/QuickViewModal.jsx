import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  Pencil,
  RefreshCw,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import BookCover from "./BookCover";
import { splitPriceParts } from "./BookCard";
import { useBag } from "./BagContext";
import { useToast } from "./ToastContext";

function formatDate(dateString) {
  if (!dateString) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(dateString));
}

export default function QuickViewModal({
  book,
  onClose,
  onToggleAvailability,
  onDeleteRequest,
  isUpdating = false,
}) {
  const { addToBag, items } = useBag();
  const toast = useToast();

  useEffect(() => {
    if (!book) return undefined;
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [book, onClose]);

  const inBag = book ? items.some((entry) => entry.book._id === book._id) : false;
  const priceParts = book ? splitPriceParts(book.price) : { whole: "0", cents: "00" };

  return (
    <AnimatePresence>
      {book && (
        <motion.div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view of ${book.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className="quick-modal"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal__close"
              onClick={onClose}
              aria-label="Close quick view"
            >
              <X size={20} />
            </button>

            <div className="quick-modal__grid">
              <div className="quick-modal__cover-col">
                <BookCover
                  bookId={book._id}
                  title={book.title}
                  author={book.author}
                  size="lg"
                  isAvailable={book.isAvailable}
                />
              </div>

              <div className="quick-modal__info">
                <div className="quick-modal__top-row">
                  <span
                    className={`status-pill ${
                      book.isAvailable
                        ? "status-pill--available"
                        : "status-pill--unavailable"
                    }`}
                  >
                    <span className="status-pill__dot" />
                    {book.isAvailable ? "In Stock • Ready to Ship" : "Unavailable"}
                  </span>
                </div>

                <h2 className="quick-modal__title">{book.title}</h2>
                <p className="quick-modal__author">
                  by <strong>{book.author}</strong>
                </p>

                <div className="amazon-price amazon-price--lg">
                  <span className="amazon-price__symbol">$</span>
                  <span className="amazon-price__whole">{priceParts.whole}</span>
                  <span className="amazon-price__cents">{priceParts.cents}</span>
                </div>

                <div className="quick-modal__meta">
                  <span>
                    <Calendar size={14} /> Added {formatDate(book.createdAt)}
                  </span>
                  <span>ID: {book._id?.slice(-8)}</span>
                </div>

                <div className="quick-modal__primary-actions">
                  <button
                    type="button"
                    className="btn btn--accent btn--lg btn--sheen"
                    disabled={!book.isAvailable}
                    onClick={() => {
                      addToBag(book, true);
                      toast.success(`"${book.title}" added to your Reading Bag.`);
                      onClose();
                    }}
                  >
                    {inBag ? <Check size={17} /> : <ShoppingBag size={17} />}
                    {book.isAvailable
                      ? inBag
                        ? "Add Another to Bag"
                        : "Add to Reading Bag"
                      : "Currently Out of Stock"}
                  </button>

                  <Link
                    to={`/books/${book._id}`}
                    className="btn btn--outline"
                    onClick={onClose}
                  >
                    Full Details
                    <ArrowUpRight size={16} />
                  </Link>
                </div>

                <div className="quick-modal__manage-bar">
                  <button
                    type="button"
                    className="action-chip action-chip--stock"
                    onClick={() => onToggleAvailability(book)}
                    disabled={isUpdating}
                  >
                    <RefreshCw size={14} className={isUpdating ? "spin" : ""} />
                    <span>
                      {isUpdating
                        ? "Updating..."
                        : book.isAvailable
                          ? "Set Out of Stock"
                          : "Restock Now"}
                    </span>
                  </button>

                  <Link
                    to={`/books/${book._id}/edit`}
                    className="action-chip action-chip--edit"
                    onClick={onClose}
                  >
                    <Pencil size={14} />
                    <span>Edit Book</span>
                  </Link>

                  <button
                    type="button"
                    className="action-chip action-chip--delete"
                    onClick={() => {
                      onClose();
                      onDeleteRequest(book);
                    }}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
