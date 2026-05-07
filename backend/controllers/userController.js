const User = require("../models/User");

exports.getUsers = async (req, res) => {
  const role = req.query.role;
  const status = req.query.status;
  const page = Number(req.query.page) > 0 ? Number(req.query.page) : 1;
  const limit = Number(req.query.limit) > 0 ? Number(req.query.limit) : 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (role) filter.role = role;
  if (status) filter.status = status;

  const users = await User.find(filter)
    .select("name email role status createdAt")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await User.countDocuments(filter);

  return res.status(200).json({
    success: true,
    total,
    page,
    users,
  });
};

exports.getUserById = async (req, res) => {
  const user = await User.findById(req.params.id).select(
    "name email role status profilePicture bio skills createdAt"
  );

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  return res.status(200).json({
    success: true,
    user,
  });
};

exports.updateUserStatus = async (req, res) => {
  const { status } = req.body;
  const allowed = ["approved", "rejected", "pending"];

  if (!allowed.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be approved, rejected, or pending",
    });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  user.status = status;
  await user.save();

  return res.status(200).json({
    success: true,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    },
  });
};

exports.deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  await User.findByIdAndDelete(req.params.id);
  return res.status(200).json({
    success: true,
    message: "User deleted",
  });
};