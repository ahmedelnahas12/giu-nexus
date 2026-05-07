const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");

dotenv.config();

mongoose.connect(process.env.MONGO_URI);

const seed = async () => {
  await User.create({
    name: "Admin",
    email: "admin@giu.com",
    password: "123456",
    role: "admin",
    status: "approved",
  });

  console.log("Admin seeded");
  process.exit();
};

seed();