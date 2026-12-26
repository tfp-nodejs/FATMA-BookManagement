import { useRef } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import BookCard from "./BookCard";

export default function BookShelfCarousel({
  title,
  eyebrow,
  books = [],
  onQuickView,
  onDeleteRequest,
  onToggleAvailability,
  updatingId = "",
}) {
  const trackRef = useRef(null);

  const scrollShelf = (direction) => {
    if (!trackRef.current) return;
    const distance = Math.max(340, trackRef.current.clientWidth * 0.72);
    trackRef.current.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  if (!books.length) return null;

  return (
    <motion.section
      className="section shelf-section"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="container container--wide">
        <div className="section__header">
          <div>
            {eyebrow && <p className="section__eyebrow">{eyebrow}</p>}
            <h2 className="section__title">{title}</h2>
          </div>
          <div className="shelf-controls">
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="shelf-arrow"
              onClick={() => scrollShelf("prev")}
              aria-label={`Scroll ${title} left`}
            >
              <ChevronLeft size={22} />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="shelf-arrow"
              onClick={() => scrollShelf("next")}
              aria-label={`Scroll ${title} right`}
            >
              <ChevronRight size={22} />
            </motion.button>
          </div>
        </div>

        <div ref={trackRef} className="shelf-track">
          {books.map((book, idx) => (
            <div key={book._id} className="shelf-track__item">
              <BookCard
                book={book}
                index={idx}
                onQuickView={onQuickView}
                onDeleteRequest={onDeleteRequest}
                onToggleAvailability={onToggleAvailability}
                isUpdating={updatingId === book._id}
              />
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
