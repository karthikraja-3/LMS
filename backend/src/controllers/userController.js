import User from "../models/User.js";

export const listUsers = async (req, res) => {
  const { role } = req.query;
  const query = role ? { role } : {};
  const users = await User.find(query).select("-password").sort({ createdAt: -1 });
  res.json(users);
};

export const getProfile = async (req, res) => {
  res.json(req.user);
};

export const updateProfile = async (req, res) => {
  const { name } = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, { name }, { new: true }).select("-password");
  res.json(user);
};
