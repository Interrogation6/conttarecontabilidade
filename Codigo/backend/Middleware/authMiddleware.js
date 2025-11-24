import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

export function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"] || "";
  const [, token] = authHeader.split(" ");
  if (!token) {
    return res.status(401).json({ message: "Token não fornecido" });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (_err) {
    return res.status(401).json({ message: "Token inválido" });
  }
}

export function authorizeRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Não autenticado" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Acesso negado" });
    }
    return next();
  };
}


