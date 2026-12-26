import { Link } from "react-router-dom";
import { AlertCircle, BookX, Plus, RefreshCw } from "lucide-react";

export function CatalogSkeleton({ count = 6 }) {
  return (
    <div className="books-grid" aria-busy="true" aria-label="Loading books">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton skeleton--cover" />
          <div className="skeleton-card__body">
            <div className="skeleton skeleton--line-sm" />
            <div className="skeleton skeleton--line-lg" />
            <div className="skeleton skeleton--line-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailsSkeleton() {
  return (
    <div className="details-skeleton" aria-busy="true" aria-label="Loading book details">
      <div className="skeleton skeleton--details-cover" />
      <div className="details-skeleton__body">
        <div className="skeleton skeleton--line-sm" />
        <div className="skeleton skeleton--line-lg" />
        <div className="skeleton skeleton--line-md" />
        <div className="skeleton skeleton--block" />
      </div>
    </div>
  );
}

export function ErrorState({
  title = "Unable to load books",
  message,
  onRetry,
}) {
  return (
    <div className="state-box state-box--error" role="alert">
      <div className="state-box__icon">
        <AlertCircle size={28} />
      </div>
      <h3>{title}</h3>
      <p>{message || "An unexpected error occurred while contacting the server."}</p>
      {onRetry && (
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          <RefreshCw size={16} />
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title = "No books found",
  message = "Your catalog is empty or no books matched your current filters.",
  actionLabel = "Add New Book",
  actionTo = "/books/new",
  onReset,
}) {
  return (
    <div className="state-box">
      <div className="state-box__icon">
        <BookX size={28} />
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      <div className="state-box__actions">
        {onReset && (
          <button type="button" className="btn btn--outline" onClick={onReset}>
            Clear Filters
          </button>
        )}
        {actionTo && (
          <Link to={actionTo} className="btn btn--primary">
            <Plus size={16} />
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
