import express from "express";
import Request from "../models/Request.js";
import Book from "../models/Book.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/:bookId", protect, async (req, res) => {
  try {
    const { bookId } = req.params;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found" });

    if (String(book.owner) === String(req.user._id))
      return res.status(400).json({ message: "Cannot request your own book" });

    const existing = await Request.findOne({ book: bookId, requester: req.user._id });
    if (existing) return res.status(400).json({ message: "Already requested" });

    const request = await Request.create({ book: bookId, requester: req.user._id });
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: "Error creating request" });
  }
});

router.get("/my", protect, async (req, res) => {
  const requests = await Request.find({ requester: req.user._id }).populate("book");
  res.json(requests);
});

router.get("/for-my-books", protect, async (req, res) => {
  const requests = await Request.find()
    .populate({
      path: "book",
      match: { owner: req.user._id },
      populate: { path: "owner", select: "username" }
    })
    .populate("requester", "username");
  res.json(requests.filter(r => r.book !== null));
});

router.put("/:id/status", protect, async (req, res) => {
  const { status } = req.body;
  try {
    const request = await Request.findById(req.params.id).populate("book");
    if (!request) return res.status(404).json({ message: "Request not found" });

    if (String(request.book.owner) !== String(req.user._id))
      return res.status(401).json({ message: "Not authorized" });

    request.status = status;
    await request.save();
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: "Error updating status" });
  }
});

export default router;
