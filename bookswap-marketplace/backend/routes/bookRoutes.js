// import express from "express";
// import multer from "multer";
// import Book from "../models/Book.js";
// import protect from "../middleware/authMiddleware.js";

// const router = express.Router();

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => cb(null, "uploads/"),
//   filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
// });
// const upload = multer({ storage });

// router.post("/", protect, upload.single("file"), async (req, res) => {
//   try {
//     const { title, author, condition } = req.body;
//     const newBook = await Book.create({
//       title, author, condition,
//       image: req.file ? req.file.path : "",
//       owner: req.user._id
//     });
//     res.json(newBook);
//   } catch (error) {
//     res.status(500).json({ message: "Error adding book" });
//   }
// });

// router.get("/", async (req, res) => {
//   const books = await Book.find().populate("owner", "username email");
//   res.json(books);
// });

// router.get("/my", protect, async (req, res) => {
//   const books = await Book.find({ owner: req.user._id });
//   res.json(books);
// });

// export default router;





import express from "express";
import multer from "multer";
import Book from "../models/Book.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

// POST /api/books - Add a new book (protected route)
router.post("/", protect, upload.single("image"), async (req, res) => {
  try {
    const { title, author, condition } = req.body;

    // Validate required fields
    if (!title || !author || !condition) {
      return res.status(400).json({ message: "Please provide title, author, and condition." });
    }

    const newBook = await Book.create({
      title,
      author,
      condition,
      image: req.file ? req.file.path : "",
      owner: req.user._id
    });

    res.status(201).json(newBook);
  } catch (error) {
    console.error("Error adding book:", error);
    res.status(500).json({ message: "Error adding book" });
  }
});

// GET /api/books - Get all books (public route)
router.get("/", async (req, res) => {
  try {
    const books = await Book.find().populate("owner", "username email");
    res.json(books);
  } catch (error) {
    console.error("Error fetching books:", error);
    res.status(500).json({ message: "Error fetching books" });
  }
});

// GET /api/books/my - Get books owned by logged-in user (protected route)
router.get("/my", protect, async (req, res) => {
  try {
    const books = await Book.find({ owner: req.user._id });
    res.json(books);
  } catch (error) {
    console.error("Error fetching user books:", error);
    res.status(500).json({ message: "Error fetching user books" });
  }
});

export default router;
