import { Router } from "express";
import { clientsController } from "../controllers/clientsController.js";
import { authorizeRole } from "../middleware/authMiddleware.js";

export const clientsRouter = Router();

clientsRouter.get("/", clientsController.list);
clientsRouter.post("/", clientsController.create);
clientsRouter.get("/:id", clientsController.getById);
clientsRouter.put("/:id", clientsController.update);
clientsRouter.delete("/:id", clientsController.remove);

// Rotas para aprovação de clientes (apenas admin)
clientsRouter.patch("/:id/approve", authorizeRole("administrador"), clientsController.approveClient);
clientsRouter.patch("/:id/reject", authorizeRole("administrador"), clientsController.rejectClient);

