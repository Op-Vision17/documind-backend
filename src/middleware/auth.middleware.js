import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    let token;

    // Token from header: Authorization: Bearer xyz
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token)
      return res.status(401).json({ success: false, msg: "Not authorized" });

    // verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // attach user to req
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user)
      return res.status(401).json({ success: false, msg: "User not found" });

    next();
  } catch (err) {
    return res.status(401).json({ success: false, msg: "Invalid token" });
  }
};
