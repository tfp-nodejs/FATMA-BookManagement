import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { createBook } from "../services/bookService";
import { useToast } from "../components/ToastContext";
import BookForm from "../components/BookForm";

export default function AddBookPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const handleCreateBook = async (payload) => {
    setSubmitting(true);
    setServerError("");
    try {
      const response = await createBook(payload);
      toast.success(response.message || "Book added to catalog.");
      if (response.book?._id) {
        navigate(`/books/${response.book._id}`);
      } else {
        navigate("/books");
      }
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
          <Link to="/books" className="back-link">
            <ArrowLeft size={16} />
            Back to Catalog
          </Link>
        </div>

        <div className="page-header page-header--compact">
          <div>
            <p className="section__eyebrow">Catalog Management</p>
            <h1 className="page-header__title">Add New Book</h1>
            <p className="page-header__subtitle">
              Publish a new title directly to your MongoDB bookstore collection.
            </p>
          </div>
        </div>

        <BookForm
          submitLabel="Add Book to Catalog"
          submittingLabel="Adding Book..."
          cancelTo="/books"
          serverError={serverError}
          isSubmitting={submitting}
          onSubmit={handleCreateBook}
        />
      </div>
    </div>
  );
}
