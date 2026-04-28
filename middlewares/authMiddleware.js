const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization;

    if (!token) {
      return res.status(401).json({ message: "No token found" });
    }

    const splitToken = token.split(" ");
    const realToken = splitToken[1];

    const data = jwt.verify(realToken, process.env.JWT_SECRET);

    req.user = data;

    next();

  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = authMiddleware;