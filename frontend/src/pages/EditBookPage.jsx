import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getBookById, updateBook } from "../services/bookService";
import { useToast } from "../components/ToastContext";
import { useBag } from "../components/BagContext";
import BookForm from "../components/BookForm";
import { DetailsSkeleton, ErrorState } from "../components/StateFeedback";

export default function EditBookPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { syncUpdatedBook } = useBag();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const loadBook = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await getBookById(id);
      setBook(data);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBook();
  }, [loadBook]);

  const initialValues = useMemo(() => {
    if (!book) {
      return { title: "", author: "", price: "", isAvailable: true };
    }
    return {
      title: book.title ?? "",
      author: book.author ?? "",
      price: book.price ?? "",
      isAvailable: Boolean(book.isAvailable),
    };
  }, [book]);

  const handleUpdateBook = async (payload) => {
    setSubmitting(true);
    setServerError("");
    try {
      const response = await updateBook(id, payload);
      if (response.book) syncUpdatedBook(response.book);
      toast.success(response.message || "Book updated successfully.");
      navigate(`/books/${id}`);
    } catch (err) {
      setServerError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page section">
      <div className="container container--wide">
        <div className="breadcrumb-row">
          <Link to={book ? `/books/${id}` : "/books"} className="back-link">
            <ArrowLeft size={16} />
            {book ? "Back to Book Details" : "Back to Catalog"}
          </Link>
        </div>

        <div className="page-header page-header--compact">
          <div>
            <p className="section__eyebrow">Catalog Management</p>
            <h1 className="page-header__title">Edit Book Details</h1>
            <p className="page-header__subtitle">
              Update title, author, pricing, or availability status.
            </p>
          </div>
        </div>

        {loading ? (
          <DetailsSkeleton />
        ) : loadError ? (
          <ErrorState
            title="Unable to load book for editing"
            message={loadError}
            onRetry={loadBook}
          />
        ) : (
          <BookForm
            initialValues={initialValues}
            bookId={id}
            submitLabel="Save Changes"
            submittingLabel="Updating..."
            cancelTo={`/books/${id}`}
            serverError={serverError}
            isSubmitting={submitting}
            onSubmit={handleUpdateBook}
          />
        )}
      </div>
    </div>
  );
}
