import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  Calendar,
  Check,
  Eye,
  Pencil,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import BookCover from "./BookCover";
import { useBag } from "./BagContext";
import { useToast } from "./ToastContext";

export function formatPrice(price) {
  const numeric = Number(price);
  if (!Number.isFinite(numeric)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(numeric);
}

export function splitPriceParts(price) {
  const numeric = Number(price);
  if (!Number.isFinite(numeric) || numeric < 0) {
    return { whole: "0", cents: "00" };
  }
  const [whole, cents = "00"] = numeric.toFixed(2).split(".");
  return { whole, cents };
}

function formatShortDate(dateString) {
  if (!dateString) return "Recently added";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateString));
}

export default function BookCard({
  book,
  index = 0,
  variant = "grid",
  onDeleteRequest,
  onToggleAvailability,
  onQuickView,
  isUpdating = false,
}) {
  const { addToBag } = useBag();
  const toast = useToast();
  const [justAdded, setJustAdded] = useState(false);

  const priceParts = splitPriceParts(book.price);

  const handleAddToBag = () => {
    if (!book.isAvailable) return;
    addToBag(book);
    setJustAdded(true);
    toast.success(`"${book.title}" added to your Reading Bag.`);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const revealDelay = Math.min(index, 8) * 0.045;

  if (variant === "list") {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.35, delay: revealDelay, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -4 }}
        className="book-list-item"
      >
        <Link to={`/books/${book._id}`} className="book-list-item__cover">
          <BookCover
            bookId={book._id}
            title={book.title}
            author={book.author}
            size="md"
            isAvailable={book.isAvailable}
          />
        </Link>

        <div className="book-list-item__main">
          <div className="book-list-item__badges">
            <span
              className={`status-pill ${
                book.isAvailable ? "status-pill--available" : "status-pill--unavailable"
              }`}
            >
              <span className="status-pill__dot" />
              {book.isAvailable ? "In Stock • Fast Dispatch" : "Currently Out of Stock"}
            </span>
            <span className="edition-tag">
              <Calendar size={14} /> {formatShortDate(book.createdAt)}
            </span>
          </div>

          <Link to={`/books/${book._id}`} className="book-list-item__title">
            {book.title}
          </Link>
          <p className="book-list-item__author">
            by <strong>{book.author}</strong>
          </p>

          <div className="book-list-item__manage">
            {onQuickView && (
              <button
                type="button"
                className="action-chip action-chip--view"
                onClick={() => onQuickView(book)}
              >
                <Eye size={15} />
                <span>Quick View</span>
              </button>
            )}

            {onToggleAvailability && (
              <button
                type="button"
                className="action-chip action-chip--stock"
                onClick={() => onToggleAvailability(book)}
                disabled={isUpdating}
              >
                <RefreshCw size={15} className={isUpdating ? "spin" : ""} />
                <span>
                  {isUpdating
                    ? "Saving..."
                    : book.isAvailable
                      ? "Mark Out of Stock"
                      : "Restock Now"}
                </span>
              </button>
            )}

            <Link to={`/books/${book._id}/edit`} className="action-chip action-chip--edit">
              <Pencil size={15} />
              <span>Edit Book</span>
            </Link>

            {onDeleteRequest && (
              <button
                type="button"
                className="action-chip action-chip--delete"
                onClick={() => onDeleteRequest(book)}
              >
                <Trash2 size={15} />
                <span>Delete</span>
              </button>
            )}
          </div>
        </div>

        <div className="book-list-item__buy-col">
          <div className="amazon-price amazon-price--lg">
            <span className="amazon-price__symbol">$</span>
            <span className="amazon-price__whole">{priceParts.whole}</span>
            <span className="amazon-price__cents">{priceParts.cents}</span>
          </div>

          <p className="book-list-item__perk">
            <Sparkles size={15} />
            {book.isAvailable ? "Ships within 24h" : "Notify on restock"}
          </p>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            className={`btn btn--lg btn--sheen book-list-item__bag-btn ${
              justAdded
                ? "btn--success-solid"
                : book.isAvailable
                  ? "btn--accent"
                  : "btn--outline"
            }`}
            disabled={!book.isAvailable}
            onClick={handleAddToBag}
          >
            {justAdded ? (
              <>
                <Check size={18} />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingBag size={18} />
                <span>{book.isAvailable ? "Add to Bag" : "Out of Stock"}</span>
              </>
            )}
          </motion.button>

          <Link to={`/books/${book._id}`} className="btn btn--outline">
            View Full Details
          </Link>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.36, delay: revealDelay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className="book-card"
    >
      <div className="book-card__stage">
        <Link to={`/books/${book._id}`} className="book-card__cover-link">
          <BookCover
            bookId={book._id}
            title={book.title}
            author={book.author}
            isAvailable={book.isAvailable}
          />
        </Link>

        <span
          className={`status-pill book-card__status ${
            book.isAvailable ? "status-pill--available" : "status-pill--unavailable"
          }`}
        >
          <span className="status-pill__dot" />
          {book.isAvailable ? "In Stock" : "Out of Stock"}
        </span>

        {onQuickView && (
          <button
            type="button"
            className="book-card__quickview-btn"
            onClick={() => onQuickView(book)}
          >
            <Eye size={16} />
            <span>Quick View</span>
          </button>
        )}
      </div>

      <div className="book-card__body">
        <p className="book-card__author">{book.author}</p>

        <Link to={`/books/${book._id}`} className="book-card__title">
          {book.title}
        </Link>

        <div className="book-card__price-row">
          <div className="amazon-price">
            <span className="amazon-price__symbol">$</span>
            <span className="amazon-price__whole">{priceParts.whole}</span>
            <span className="amazon-price__cents">{priceParts.cents}</span>
          </div>
          <span className="book-card__delivery">
            {book.isAvailable ? "Fast Dispatch" : "Restocking"}
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          className={`btn btn--sheen book-card__bag-btn ${
            justAdded
              ? "btn--success-solid"
              : book.isAvailable
                ? "btn--accent"
                : "btn--outline"
          }`}
          disabled={!book.isAvailable}
          onClick={handleAddToBag}
        >
          {justAdded ? (
            <>
              <Check size={17} />
              <span>Added to Bag!</span>
            </>
          ) : (
            <>
              <ShoppingBag size={17} />
              <span>{book.isAvailable ? "Add to Reading Bag" : "Out of Stock"}</span>
            </>
          )}
        </motion.button>

        <div className="book-card__manage-row">
          {onToggleAvailability && (
            <button
              type="button"
              className="action-chip action-chip--stock"
              onClick={() => onToggleAvailability(book)}
              disabled={isUpdating}
              title={book.isAvailable ? "Set Out of Stock" : "Restock Book"}
            >
              <RefreshCw size={14} className={isUpdating ? "spin" : ""} />
              <span>
                {isUpdating ? "Saving..." : book.isAvailable ? "Set Out" : "Restock"}
              </span>
            </button>
          )}

          <Link
            to={`/books/${book._id}/edit`}
            className="action-chip action-chip--edit"
            title={`Edit ${book.title}`}
          >
            <Pencil size={14} />
            <span>Edit</span>
          </Link>

          {onDeleteRequest && (
            <button
              type="button"
              className="action-chip action-chip--delete"
              onClick={() => onDeleteRequest(book)}
              title={`Delete ${book.title}`}
            >
              <Trash2 size={14} />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
