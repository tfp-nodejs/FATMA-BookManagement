import { Link } from "react-router-dom";
import { BookOpen, Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="page section">
      <div className="container">
        <div className="state-box">
          <div className="state-box__icon">
            <BookOpen size={28} />
          </div>
          <h3>Page Not Found</h3>
          <p>
            The shelf you are looking for does not exist or may have been moved.
          </p>
          <div className="state-box__actions">
            <Link to="/" className="btn btn--primary">
              <Home size={16} />
              Back to Home
            </Link>
            <Link to="/books" className="btn btn--outline">
              Browse Catalog
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
