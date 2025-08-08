const Book = require('../models/Book');

exports.createBook = async (req, res) => {
  const { title, author, condition, image } = req.body;
  const book = await Book.create({ title, author, condition, image, owner: req.userId });
  res.json(book);
};

exports.getAllBooks = async (req, res) => {
  const books = await Book.find().populate('owner', 'username email');
  res.json(books);
};

exports.getMyBooks = async (req, res) => {
  const books = await Book.find({ owner: req.userId });
  res.json(books);
};