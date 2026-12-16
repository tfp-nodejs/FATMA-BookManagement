# Book Management API

A RESTful API for managing books, built using Node.js, Express.js, MongoDB, and Mongoose.

## Features

- Get all books.
- Get a book by ID.
- Create a new book.
- Update book information using PATCH and PUT.
- Delete a book.
- Request logging middleware.
- Not Found middleware.
- Global Error Handler.
- Mongoose validation and error handling.

## Technologies

- Node.js
- Express.js
- MongoDB
- Mongoose
- Postman

## Installation

1. Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/book_management
```

4. Run the project:

```bash
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/books | Get all books |
| GET | /api/books/:id | Get book by ID |
| POST | /api/books | Create a book |
| PATCH | /api/books/:id | Update book |
| PUT | /api/books/:id | Replace book |
| DELETE | /api/books/:id | Delete book |

## Author

Computer Engineering Student
