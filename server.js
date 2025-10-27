// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const connectDB = async () => {
  try {
    const conn = await mongoose.connect("mongodb://127.0.0.1:27017/borrowed_shelf");
    console.log("Connected MongoDB: " + conn.connection.name);
  } catch (e) {
    console.log("DB Connection Error: " + e.message);
  }
};
connectDB();

const bookSchema = new mongoose.Schema({
  id: { type: Number, unique: true, required: true },
  name: { type: String, required: true },
  qty: { type: Number, required: true },
  category: { type: String, required: true } // new single category field
});

const Book = mongoose.model("Book", bookSchema);

// root
app.get("/", (req, res) => {
  res.send("Borrowed Shelf API");
});

// get all books
app.get("/books", async (req, res) => {
  try {
    // return all fields except internal ones
    const books = await Book.find({}, { __v: 0, _id: 0 }).sort({ id: 1 });
    res.json(books);
  } catch (e) {
    console.log("Error: " + e.message);
    res.status(500).json({ msg: e.message });
  }
});

// get single book
app.get("/books/:bid", async (req, res) => {
  const id = parseInt(req.params.bid);
  try {
    const book = await Book.findOne({ id: id }, { __v: 0, _id: 0 });
    if (!book) return res.status(404).json({ msg: "Book Not Found" });
    res.json(book);
  } catch (e) {
    console.log("Error: " + e.message);
    res.status(500).json({ msg: e.message });
  }
});

// add book
app.post("/books", async (req, res) => {
  const { id, name, qty, category } = req.body;
  if (id == null || !name || qty == null || !category) {
    return res.status(400).json({ msg: "Please provide id, name, qty and category" });
  }
  try {
    const exists = await Book.findOne({ id: id });
    if (exists) return res.status(409).json({ msg: "Book with this ID already exists" });

    const newBook = new Book({ id, name, qty, category });
    await newBook.save();
    res.json({ book: { id, name, qty, category }, msg: "Book added successfully" });
  } catch (e) {
    console.log("Error: " + e.message);
    res.status(500).json({ msg: e.message });
  }
});

// update book (partial - updates name and/or qty and/or category)
app.put("/books/:bid", async (req, res) => {
  const id = parseInt(req.params.bid);
  const payload = {};
  if (req.body.name !== undefined) payload.name = req.body.name;
  if (req.body.qty !== undefined) payload.qty = req.body.qty;
  if (req.body.category !== undefined) payload.category = req.body.category;

  if (Object.keys(payload).length === 0) {
    return res.status(400).json({ msg: "Nothing to update" });
  }

  try {
    const result = await Book.updateOne({ id: id }, { $set: payload });
    if (result.matchedCount === 0) {
      return res.status(404).json({ msg: "Book Not Found" });
    }
    res.json({ msg: "Book updated successfully" });
  } catch (e) {
    console.log("Error: " + e.message);
    res.status(500).json({ msg: e.message });
  }
});

// delete book
app.delete("/books/:bid", async (req, res) => {
  const id = parseInt(req.params.bid);
  try {
    const result = await Book.deleteOne({ id: id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ msg: "Book Not Found" });
    }
    res.json({ msg: "Book deleted successfully" });
  } catch (e) {
    console.log("Error: " + e.message);
    res.status(500).json({ msg: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server started at port " + PORT);
});
