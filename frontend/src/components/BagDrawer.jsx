import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useBag } from "./BagContext";
import { useToast } from "./ToastContext";
import BookCover from "./BookCover";
import { formatPrice } from "./BookCard";

export default function BagDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    isOpen,
    closeBag,
    updateQuantity,
    removeFromBag,
    clearBag,
  } = useBag();
  const toast = useToast();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") closeBag();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeBag]);

  const freeShippingThreshold = 35;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Reading Bag"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeBag}
        >
          <motion.aside
            className="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer__header">
              <div className="drawer__title-group">
                <span className="drawer__badge-icon">
                  <ShoppingBag size={18} />
                </span>
                <div>
                  <h2>Your Reading Bag</h2>
                  <p>
                    {totalCount} {totalCount === 1 ? "edition" : "editions"} selected
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={closeBag}
                aria-label="Close Reading Bag"
              >
                <X size={18} />
              </button>
            </div>

            <div className="drawer__shipping-bar">
              <div className="drawer__shipping-text">
                <Sparkles size={14} />
                {remainingForFreeShipping === 0 && subtotal > 0 ? (
                  <span>
                    Unlocked <strong>Complimentary Express Delivery</strong>
                  </span>
                ) : (
                  <span>
                    Add <strong>{formatPrice(remainingForFreeShipping)}</strong> more for
                    free express delivery
                  </span>
                )}
              </div>
              <div className="drawer__progress-track">
                <div
                  className="drawer__progress-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="drawer__body">
              {items.length === 0 ? (
                <div className="drawer__empty">
                  <div className="drawer__empty-icon">
                    <ShoppingBag size={30} />
                  </div>
                  <h3>Your bag is empty</h3>
                  <p>
                    Explore the catalog and add available editions to preview your
                    reading order.
                  </p>
                  <Link to="/books" className="btn btn--accent" onClick={closeBag}>
                    Explore Catalog
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                <ul className="drawer__list">
                  <AnimatePresence initial={false}>
                    {items.map(({ book, quantity }) => (
                      <motion.li
                        key={book._id}
                        layout
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        transition={{ duration: 0.2 }}
                        className="bag-item"
                      >
                        <Link
                          to={`/books/${book._id}`}
                          className="bag-item__cover"
                          onClick={closeBag}
                        >
                          <BookCover
                            bookId={book._id}
                            title={book.title}
                            author={book.author}
                            size="sm"
                            interactive3D={false}
                          />
                        </Link>

                        <div className="bag-item__info">
                          <Link
                            to={`/books/${book._id}`}
                            className="bag-item__title"
                            onClick={closeBag}
                          >
                            {book.title}
                          </Link>
                          <p className="bag-item__author">{book.author}</p>
                          <p className="bag-item__price">
                            {formatPrice(Number(book.price) * quantity)}
                          </p>

                          <div className="bag-item__controls">
                            <div className="qty-stepper">
                              <button
                                type="button"
                                onClick={() => updateQuantity(book._id, -1)}
                                aria-label={`Decrease quantity of ${book.title}`}
                              >
                                <Minus size={13} />
                              </button>
                              <span>{quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(book._id, 1)}
                                aria-label={`Increase quantity of ${book.title}`}
                              >
                                <Plus size={13} />
                              </button>
                            </div>

                            <button
                              type="button"
                              className="bag-item__remove"
                              onClick={() => removeFromBag(book._id)}
                              aria-label={`Remove ${book.title}`}
                            >
                              <Trash2 size={14} />
                              Remove
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="drawer__footer">
                <div className="drawer__subtotal">
                  <span>Subtotal ({totalCount} items)</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>
                <div className="drawer__footer-actions">
                  <button
                    type="button"
                    className="btn btn--accent btn--lg btn--sheen drawer__checkout-btn"
                    onClick={() => {
                      toast.success(
                        `Order summary ready for ${totalCount} ${
                          totalCount === 1 ? "book" : "books"
                        } (${formatPrice(subtotal)}).`,
                        "Reading Bag Reserved"
                      );
                      clearBag();
                      closeBag();
                    }}
                  >
                    Reserve Order • {formatPrice(subtotal)}
                    <ArrowRight size={17} />
                  </button>
                  <button type="button" className="link-btn" onClick={clearBag}>
                    Clear Reading Bag
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
