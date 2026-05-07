const User = require("../models/User");

exports.getPendingUsers = async (req, res) => {
  const users = await User.find({ status: "pending" });
  res.json(users);
};

exports.approveUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  user.status = "approved";
  await user.save();
  res.json(user);
};

exports.rejectUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  user.status = "rejected";
  await user.save();
  res.json(user);
};