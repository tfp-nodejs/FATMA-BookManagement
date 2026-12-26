import { useState } from "react";
import { motion } from "motion/react";
import { getBookCoverTheme } from "../assets/coverThemes";

export default function BookCover({
  bookId,
  title = "Untitled Edition",
  author = "Unknown Author",
  size = "md",
  isAvailable = true,
  interactive3D = true,
}) {
  const theme = getBookCoverTheme(bookId || title);
  const [imgFailed, setImgFailed] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (event) => {
    if (!interactive3D) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 12).toFixed(2)),
      rotateY: Number((x * 16).toFixed(2)),
    });
  };

  const resetTilt = () => {
    if (interactive3D) {
      setTilt({ rotateX: 0, rotateY: 0 });
    }
  };

  return (
    <div
      className={`book-cover-stage ${interactive3D ? "book-cover-stage--3d" : ""}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
    >
      <motion.div
        className={`book-cover book-cover--${size} ${!isAvailable ? "book-cover--muted" : ""}`}
        style={{
          color: theme.text,
          "--cover-accent": theme.accent,
          "--cover-muted": theme.muted,
          transformStyle: "preserve-3d",
        }}
        animate={
          interactive3D
            ? {
                rotateX: tilt.rotateX,
                rotateY: tilt.rotateY,
                y: tilt.rotateX !== 0 || tilt.rotateY !== 0 ? -6 : 0,
              }
            : undefined
        }
        transition={{ type: "spring", stiffness: 280, damping: 20 }}
      >
        {!imgFailed && (
          <img
            src={theme.image}
            alt=""
            className="book-cover__art-img"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        )}
        <div
          className="book-cover__scrim"
          style={{ background: theme.overlay }}
          aria-hidden="true"
        />
        <div className="book-cover__gloss" aria-hidden="true" />
        <div className="book-cover__spine" aria-hidden="true" />
        <div className="book-cover__pages" aria-hidden="true" />

        <div className="book-cover__frame">
          <span className="book-cover__imprint">{theme.editionLabel}</span>
          <div className="book-cover__meta">
            <h3 className="book-cover__title">{title}</h3>
            <p className="book-cover__author">{author}</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
