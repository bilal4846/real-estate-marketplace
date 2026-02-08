// // middleware/adminOnly.mjs
// export const adminOnly = (req, res, next) => {
//   if (req.user && req.user.role === "admin") {
//     next(); // ✅ admin allowed
//   } else {
//     res.status(403).json({ message: "Access denied, Admins only" });
//   }
// };

// middleware/roleCheck.mjs
export const roleCheck = (allowedRoles) => {
  return (req, res, next) => {
    if (req.user && allowedRoles.includes(req.user.role)) {
      next(); // ✅ Role allowed
    } else {
      res.status(403).json({ message: "Access denied: Insufficient role" });
    }
  };
};
