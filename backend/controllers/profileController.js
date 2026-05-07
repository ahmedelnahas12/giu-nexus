exports.getProfile = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Profile setup route ready",
  });
};
