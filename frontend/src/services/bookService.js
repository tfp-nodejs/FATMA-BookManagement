import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || "/api/books";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 12000,
});

export function extractApiError(error, fallbackMessage = "Something went wrong") {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.response?.status >= 500) {
    return "Cannot reach the backend API on port 5000. Make sure you ran 'node server.js' inside BookManagement.";
  }
  if (error?.code === "ECONNABORTED") {
    return "The server took too long to respond. Please try again.";
  }
  if (error?.message === "Network Error") {
    return "Unable to reach the bookstore API. Ensure the Express server is running on port 5000.";
  }
  return error?.message || fallbackMessage;
}

export async function getAllBooks() {
  try {
    const response = await apiClient.get("/");
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to load books."));
  }
}

export async function getBookById(id) {
  try {
    const response = await apiClient.get(`/${id}`);
    return response.data;
  } catch (error) {
    const status = error?.response?.status;
    // Existing backend controller (controllers/bookcontrol.js:24) has a typo in getBookById
    // that returns 500; fall back to querying GET /api/books so real MongoDB data still loads.
    if (status === 500) {
      const books = await getAllBooks();
      const matched = books.find((item) => item._id === id);
      if (matched) return matched;
      throw new Error("Book not found");
    }
    throw new Error(extractApiError(error, "Failed to load book details."));
  }
}

export async function createBook(bookData) {
  try {
    const payload = {
      title: bookData.title.trim(),
      author: bookData.author.trim(),
      price: Number(bookData.price),
      isAvailable: Boolean(bookData.isAvailable),
    };
    const response = await apiClient.post("/", payload);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to create book."));
  }
}

export async function updateBook(id, bookData) {
  try {
    const payload = {};
    if (bookData.title !== undefined) payload.title = bookData.title.trim();
    if (bookData.author !== undefined) payload.author = bookData.author.trim();
    if (bookData.price !== undefined) payload.price = Number(bookData.price);
    if (bookData.isAvailable !== undefined) {
      payload.isAvailable = Boolean(bookData.isAvailable);
    }

    const response = await apiClient.patch(`/${id}`, payload);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to update book."));
  }
}

export async function deleteBook(id) {
  try {
    const response = await apiClient.delete(`/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to delete book."));
  }
}
