const Request = require('../models/Request');

exports.sendRequest = async (req, res) => {
  const { bookId } = req.body;
  const request = await Request.create({ book: bookId, requester: req.userId });
  res.json(request);
};

exports.getMyRequests = async (req, res) => {
  const requests = await Request.find({ requester: req.userId }).populate('book');
  res.json(requests);
};

exports.getReceivedRequests = async (req, res) => {
  const requests = await Request.find().populate({ path: 'book', match: { owner: req.userId } });
  const filtered = requests.filter(r => r.book !== null);
  res.json(filtered);
};

exports.updateRequestStatus = async (req, res) => {
  const { status } = req.body;
  const updated = await Request.findByIdAndUpdate(req.params.id, { status }, { new: true });
  res.json(updated);
};