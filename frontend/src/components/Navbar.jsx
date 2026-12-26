import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen,
  Menu,
  Moon,
  PlusCircle,
  Search,
  ShoppingBag,
  Sun,
  X,
} from "lucide-react";
import { useBag } from "./BagContext";
import { useTheme } from "./ThemeContext";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalCount, openBag, pulseKey } = useBag();
  const { isDark, toggleTheme } = useTheme();

  const [searchValue, setSearchValue] = useState("");
  const [availabilityScope, setAvailabilityScope] = useState("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchValue(params.get("q") || "");
    setAvailabilityScope(params.get("availability") || "all");
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    const trimmed = searchValue.trim();
    if (trimmed) params.set("q", trimmed);
    if (availabilityScope !== "all") params.set("availability", availabilityScope);
    const qs = params.toString();
    navigate(qs ? `/books?${qs}` : "/books");
  };

  return (
    <header className="site-header">
      <div className="navbar">
        <div className="container container--wide navbar__inner">
          <Link to="/" className="brand" aria-label="ReadNest Home">
            <motion.span
              className="brand__mark"
              whileHover={{ rotate: -8, scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: "spring", stiffness: 360, damping: 18 }}
            >
              <BookOpen size={22} strokeWidth={2.2} />
            </motion.span>
            <span className="brand__text">
              <strong>ReadNest</strong>
              <small>Your Reading Corner</small>
            </span>
          </Link>

          <form
            className="amazon-search"
            onSubmit={handleSearchSubmit}
            role="search"
          >
            <select
              className="amazon-search__scope"
              value={availabilityScope}
              onChange={(e) => setAvailabilityScope(e.target.value)}
              aria-label="Filter search by availability"
            >
              <option value="all">All Books</option>
              <option value="available">In Stock</option>
              <option value="unavailable">Out of Stock</option>
            </select>

            <div className="amazon-search__input-wrap">
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search books or authors..."
                aria-label="Search books by title or author"
              />
              {searchValue && (
                <button
                  type="button"
                  className="amazon-search__clear"
                  onClick={() => {
                    setSearchValue("");
                    if (location.pathname === "/books") {
                      navigate("/books");
                    }
                  }}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="amazon-search__submit"
              aria-label="Submit search"
            >
              <Search size={19} />
            </button>
          </form>

          <nav className="navbar__links" aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `nav-link ${isActive ? "nav-link--active" : ""}`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/books"
              end
              className={({ isActive }) =>
                `nav-link ${isActive ? "nav-link--active" : ""}`
              }
            >
              Catalog
            </NavLink>

            <motion.button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isDark ? "sun" : "moon"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  style={{ display: "grid", placeItems: "center" }}
                >
                  {isDark ? <Sun size={18} /> : <Moon size={18} />}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            <Link to="/books/new" className="btn btn--accent btn--sm btn--sheen">
              <PlusCircle size={17} />
              <span>Add Book</span>
            </Link>

            <motion.button
              key={pulseKey}
              type="button"
              className="bag-trigger"
              onClick={openBag}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              animate={pulseKey > 0 ? { scale: [1, 1.15, 1] } : undefined}
              transition={{ duration: 0.35 }}
              aria-label={`Open Reading Bag with ${totalCount} items`}
            >
              <ShoppingBag size={19} />
              <span className="bag-trigger__label">Bag</span>
              <span className="bag-trigger__count">{totalCount}</span>
            </motion.button>
          </nav>

          <div className="navbar__mobile-right">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              className="bag-trigger bag-trigger--compact"
              onClick={openBag}
              aria-label={`Open Reading Bag with ${totalCount} items`}
            >
              <ShoppingBag size={18} />
              <span className="bag-trigger__count">{totalCount}</span>
            </button>

            <button
              type="button"
              className="navbar__toggle"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        <div className="subnav">
          <div className="container container--wide subnav__inner">
            <Link to="/books" className="subnav__pill">
              All Editions
            </Link>
            <Link to="/books?availability=available" className="subnav__pill">
              Ready to Ship
            </Link>
            <Link to="/books?sort=price-asc" className="subnav__pill">
              Best Value
            </Link>
            <Link to="/books?sort=newest" className="subnav__pill">
              New Releases
            </Link>
            <Link to="/books/new" className="subnav__pill subnav__pill--highlight">
              + Publish Book to Catalog
            </Link>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              className="navbar__mobile"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <form className="navbar__mobile-search" onSubmit={handleSearchSubmit}>
                <Search className="navbar__search-icon" size={17} />
                <input
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search books or authors..."
                  aria-label="Search books"
                />
              </form>
              <div className="navbar__mobile-links">
                <Link to="/" className="nav-link">
                  Home
                </Link>
                <Link to="/books" className="nav-link">
                  Catalog
                </Link>
                <Link to="/books/new" className="btn btn--accent btn--sheen">
                  <PlusCircle size={17} />
                  Add New Book
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
