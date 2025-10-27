// server.js
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory array to store books instead of MongoDB
let books = [];

// Root test route
app.get("/", (req, res) => {
  res.send("Borrowed Shelf API (Array Version)");
});

// Get all books
app.get("/books", (req, res) => {
  res.json(books);
});

// Get single book by ID
app.get("/books/:bid", (req, res) => {
  const id = parseInt(req.params.bid);
  const book = books.find(b => b.id === id);
  if (!book) return res.status(404).json({ msg: "Book Not Found" });
  res.json(book);
});

// Add new book
app.post("/books", (req, res) => {
  const { id, name, qty, category } = req.body;

  if (id == null || !name || qty == null || !category) {
    return res.status(400).json({ msg: "Please provide id, name, qty and category" });
  }

  const exists = books.find(b => b.id === id);
  if (exists) return res.status(409).json({ msg: "Book with this ID already exists" });

  const newBook = { id, name, qty, category };
  books.push(newBook);

  res.json({ book: newBook, msg: "Book added successfully" });
});

// Update book
app.put("/books/:bid", (req, res) => {
  const id = parseInt(req.params.bid);
  const bookIndex = books.findIndex(b => b.id === id);

  if (bookIndex === -1) return res.status(404).json({ msg: "Book Not Found" });

  const updated = { ...books[bookIndex], ...req.body };
  books[bookIndex] = updated;

  res.json({ msg: "Book updated successfully" });
});

// Delete book
app.delete("/books/:bid", (req, res) => {
  const id = parseInt(req.params.bid);
  const bookIndex = books.findIndex(b => b.id === id);

  if (bookIndex === -1) return res.status(404).json({ msg: "Book Not Found" });

  books.splice(bookIndex, 1);
  res.json({ msg: "Book deleted successfully" });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log("Server started at port " + PORT);
});
