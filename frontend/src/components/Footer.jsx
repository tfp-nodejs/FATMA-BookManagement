import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container container--wide footer__inner">
        <div className="footer__brand">
          <div className="brand">
            <span className="brand__mark">
              <BookOpen size={18} strokeWidth={2.2} />
            </span>
            <span className="brand__text">
              <strong>ReadNest</strong>
              <small>Your Reading Corner</small>
            </span>
          </div>
          <p className="footer__copy">
            Discover, collect, and manage your next great read — connected live to
            your MongoDB &amp; Express bookstore.
          </p>
        </div>

        <div className="footer__links">
          <div>
            <h4>Explore</h4>
            <ul>
              <li>
                <Link to="/">Featured Editions</Link>
              </li>
              <li>
                <Link to="/books">Full Catalog</Link>
              </li>
              <li>
                <Link to="/books/new">Add a Title</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Collection</h4>
            <ul>
              <li>
                <Link to="/books?availability=available">In Stock Now</Link>
              </li>
              <li>
                <Link to="/books?availability=unavailable">Currently Unavailable</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} ReadNest Bookstore</span>
        <span>Powered by Express &amp; MongoDB</span>
      </div>
    </footer>
  );
}
