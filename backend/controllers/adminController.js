const User = require("../models/User");
const JobPost = require("../models/JobPost");
const Application = require("../models/Application");

const toCountMap = (rows) =>
  rows.reduce((acc, row) => {
    if (row && row._id) acc[row._id] = row.count;
    return acc;
  }, {});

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

exports.getAdminStats = async (req, res) => {
  const usersByRoleAgg = await User.aggregate([
    { $group: { _id: "$role", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  const jobsByStatusAgg = await JobPost.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  const appsByStatusAgg = await Application.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  const topJobs = await Application.aggregate([
    { $group: { _id: "$job", applicationCount: { $sum: 1 } } },
    { $sort: { applicationCount: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: "jobposts",
        localField: "_id",
        foreignField: "_id",
        as: "job",
      },
    },
    { $unwind: "$job" },
    {
      $project: {
        _id: "$job._id",
        title: "$job.title",
        company: "$job.companyName",
        applicationCount: 1,
      },
    },
  ]);

  return res.status(200).json({
    success: true,
    stats: {
      usersByRole: toCountMap(usersByRoleAgg),
      jobsByStatus: toCountMap(jobsByStatusAgg),
      appsByStatus: toCountMap(appsByStatusAgg),
      topJobs,
    },
  });
};