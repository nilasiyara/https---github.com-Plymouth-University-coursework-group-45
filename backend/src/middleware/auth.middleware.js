import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  // ... (keep your existing protect logic here) ...
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized - No token" });
  }
  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const admin = (req, res, next) => {
  if (req.user?.role?.toLowerCase() === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Admin access denied" });
  }
};


// Allows access to Admin, Staff, Manager, or Receptionist
export const staff = (req, res, next) => {
  const role = req.user?.role?.toLowerCase();
  
  // List all roles that are allowed to view this data
  const allowedRoles = ["admin", "staff", "manager", "receptionist"];

  if (allowedRoles.includes(role)) {
    next();
  } else {
    res.status(403).json({ message: "Staff access denied" });
  }
};
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    const role = req.user?.role?.toLowerCase();

    if (!role || !allowedRoles.includes(role)) {
      return res.status(403).json({
        message: "Access denied: insufficient permissions",
      });
    }

    next();
  };
};
