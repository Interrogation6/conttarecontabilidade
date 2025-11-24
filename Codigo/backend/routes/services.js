import { Router } from "express";
import { servicesController } from "../controllers/servicesController.js";

export const servicesRouter = Router();

servicesRouter.get("/", servicesController.list);
servicesRouter.post("/", servicesController.create);
servicesRouter.get("/:id", servicesController.getById);
servicesRouter.put("/:id", servicesController.update);
servicesRouter.delete("/:id", servicesController.remove);


