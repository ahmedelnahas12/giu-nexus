const User = require("../models/User");
const JobPost = require("../models/JobPost");
const Application = require("../models/Application");

const toCountMap = (rows) =>
  rows.reduce((acc, row) => {
    if (row && row._id) acc[row._id] = row.count;
    return acc;
  }, {});

exports.getPendingUsers = async (req, res) => {
  try {
    const users = await User.find({ status: "pending" });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.approveUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    
    user.status = "approved";
    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.rejectUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.status = "rejected";
    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAdminStats = async (req, res) => {
  try {
    const usersByRoleAgg = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]);

    const jobsByStatusAgg = await JobPost.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const appsByStatusAgg = await Application.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const topJobs = await Application.aggregate([
      { $group: { _id: "$job", applicationCount: { $sum: 1 } } },
      { $sort: { applicationCount: -1 } },
      { $limit: 5 },
      { $lookup: { from: "jobposts", localField: "_id", foreignField: "_id", as: "job" } },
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
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};