import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import BookCover from "./BookCover";
import { formatPrice } from "./BookCard";

function validateForm(values) {
  const errors = {};
  const trimmedTitle = values.title.trim();
  const trimmedAuthor = values.author.trim();
  const numericPrice = Number(values.price);

  if (!trimmedTitle) {
    errors.title = "Book title is required.";
  } else if (trimmedTitle.length < 3) {
    errors.title = "Title must be at least 3 characters.";
  } else if (trimmedTitle.length > 100) {
    errors.title = "Title cannot exceed 100 characters.";
  }

  if (!trimmedAuthor) {
    errors.author = "Author name is required.";
  }

  if (values.price === "" || values.price === null || values.price === undefined) {
    errors.price = "Price is required.";
  } else if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    errors.price = "Price must be greater than 0.";
  }

  return errors;
}

const DEFAULT_INITIAL_VALUES = {
  title: "",
  author: "",
  price: "",
  isAvailable: true,
};

export default function BookForm({
  initialValues = DEFAULT_INITIAL_VALUES,
  bookId,
  submitLabel = "Save Book",
  submittingLabel = "Saving...",
  cancelTo = "/books",
  serverError = "",
  isSubmitting = false,
  onSubmit,
}) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(initialValues);
    setTouched({});
    setErrors({});
  }, [initialValues]);

  const handleChange = (field, value) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (touched[field]) {
      setErrors(validateForm(next));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateForm(values));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateForm(values);
    setTouched({ title: true, author: true, price: true });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    onSubmit({
      title: values.title.trim(),
      author: values.author.trim(),
      price: Number(values.price),
      isAvailable: Boolean(values.isAvailable),
    });
  };

  const previewTitle = values.title.trim() || "Your Book Title";
  const previewAuthor = values.author.trim() || "Author Name";
  const previewPrice =
    Number(values.price) > 0 ? formatPrice(values.price) : "$0.00";

  return (
    <div className="form-layout">
      <form className="book-form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <div className="alert alert--error" role="alert">
            <AlertCircle size={18} />
            <span>{serverError}</span>
          </div>
        )}

        <div className="form-field">
          <div className="form-field__label-row">
            <label htmlFor="title">Book Title</label>
            <span className="char-counter">{values.title.trim().length}/100</span>
          </div>
          <input
            id="title"
            name="title"
            type="text"
            value={values.title}
            onChange={(e) => handleChange("title", e.target.value)}
            onBlur={() => handleBlur("title")}
            placeholder="e.g. The Architecture of Solitude"
            maxLength={100}
            className={touched.title && errors.title ? "input--error" : ""}
            required
          />
          {touched.title && errors.title ? (
            <p className="field-error">{errors.title}</p>
          ) : (
            <p className="field-hint">Must be between 3 and 100 characters.</p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="author">Author</label>
          <input
            id="author"
            name="author"
            type="text"
            value={values.author}
            onChange={(e) => handleChange("author", e.target.value)}
            onBlur={() => handleBlur("author")}
            placeholder="e.g. Elena Vance"
            className={touched.author && errors.author ? "input--error" : ""}
            required
          />
          {touched.author && errors.author && (
            <p className="field-error">{errors.author}</p>
          )}
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="price">Price (USD)</label>
            <div className="input-prefix-wrap">
              <span className="input-prefix">$</span>
              <input
                id="price"
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                value={values.price}
                onChange={(e) => handleChange("price", e.target.value)}
                onBlur={() => handleBlur("price")}
                placeholder="24.99"
                className={touched.price && errors.price ? "input--error" : ""}
                required
              />
            </div>
            {touched.price && errors.price && (
              <p className="field-error">{errors.price}</p>
            )}
          </div>

          <div className="form-field">
            <span className="form-field__label-text">Stock Availability</span>
            <label className="switch-card" htmlFor="isAvailable">
              <input
                id="isAvailable"
                name="isAvailable"
                type="checkbox"
                checked={Boolean(values.isAvailable)}
                onChange={(e) => handleChange("isAvailable", e.target.checked)}
              />
              <span className="switch-card__control" aria-hidden="true">
                <span className="switch-card__thumb" />
              </span>
              <span className="switch-card__copy">
                <strong>
                  {values.isAvailable ? "Available in Stock" : "Unavailable"}
                </strong>
                <small>
                  {values.isAvailable
                    ? "Visible as ready for purchase"
                    : "Marked as currently out of stock"}
                </small>
              </span>
            </label>
          </div>
        </div>

        <div className="form-actions">
          <Link to={cancelTo} className="btn btn--outline">
            Cancel
          </Link>
          <button
            type="submit"
            className="btn btn--accent btn--lg btn--sheen"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={17} className="spin" />
                {submittingLabel}
              </>
            ) : (
              <>
                <Check size={17} />
                {submitLabel}
              </>
            )}
          </button>
        </div>
      </form>

      <aside className="form-preview" aria-label="Live cover preview">
        <p className="form-preview__eyebrow">Live Storefront Preview</p>
        <div className="form-preview__card">
          <BookCover
            bookId={bookId || previewTitle}
            title={previewTitle}
            author={previewAuthor}
            size="lg"
            isAvailable={Boolean(values.isAvailable)}
          />
          <div className="form-preview__meta">
            <span
              className={`status-pill ${
                values.isAvailable
                  ? "status-pill--available"
                  : "status-pill--unavailable"
              }`}
            >
              <span className="status-pill__dot" />
              {values.isAvailable ? "Available" : "Unavailable"}
            </span>
            <strong className="form-preview__price">{previewPrice}</strong>
          </div>
        </div>
      </aside>
    </div>
  );
}
