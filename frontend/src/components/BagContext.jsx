import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const BagContext = createContext(null);
const STORAGE_KEY = "vellum_ink_reading_bag_v1";

function loadInitialBag() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function BagProvider({ children }) {
  const [items, setItems] = useState(loadInitialBag);
  const [isOpen, setIsOpen] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addToBag = useCallback((book, openDrawer = false) => {
    if (!book?._id || !book.isAvailable) return;

    setItems((prev) => {
      const existing = prev.find((entry) => entry.book._id === book._id);
      if (existing) {
        return prev.map((entry) =>
          entry.book._id === book._id
            ? { ...entry, book, quantity: entry.quantity + 1 }
            : entry
        );
      }
      return [...prev, { book, quantity: 1 }];
    });

    setPulseKey((prev) => prev + 1);
    if (openDrawer) setIsOpen(true);
  }, []);

  const updateQuantity = useCallback((bookId, delta) => {
    setItems((prev) =>
      prev
        .map((entry) =>
          entry.book._id === bookId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const removeFromBag = useCallback((bookId) => {
    setItems((prev) => prev.filter((entry) => entry.book._id !== bookId));
  }, []);

  const clearBag = useCallback(() => {
    setItems([]);
  }, []);

  const syncDeletedBook = useCallback((bookId) => {
    setItems((prev) => prev.filter((entry) => entry.book._id !== bookId));
  }, []);

  const syncUpdatedBook = useCallback((updatedBook) => {
    if (!updatedBook?._id) return;
    setItems((prev) =>
      prev
        .map((entry) =>
          entry.book._id === updatedBook._id
            ? { ...entry, book: updatedBook }
            : entry
        )
        .filter((entry) => entry.book.isAvailable)
    );
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, entry) => sum + Number(entry.book.price || 0) * entry.quantity,
        0
      ),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      subtotal,
      isOpen,
      pulseKey,
      openBag: () => setIsOpen(true),
      closeBag: () => setIsOpen(false),
      addToBag,
      updateQuantity,
      removeFromBag,
      clearBag,
      syncDeletedBook,
      syncUpdatedBook,
    }),
    [
      items,
      totalCount,
      subtotal,
      isOpen,
      pulseKey,
      addToBag,
      updateQuantity,
      removeFromBag,
      clearBag,
      syncDeletedBook,
      syncUpdatedBook,
    ]
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) {
    throw new Error("useBag must be used within a BagProvider");
  }
  return ctx;
}
