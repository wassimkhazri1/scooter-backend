const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(403).json({ error: "Token requis" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token invalide" });
  }
};

const isAdmin = (req, res, next) => {
  if (req.userRole !== "administrateur") {
    return res.status(403).json({ error: "Accès réservé aux administrateurs" });
  }
  next();
};

module.exports = { verifyToken, isAdmin };
