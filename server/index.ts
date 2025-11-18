import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { getWorkflowState, putWorkflowState, listWorkflows, createWorkflow, deleteWorkflow } from "./routes/workflows";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Workflow APIs
  app.get("/api/workflows", listWorkflows);
  app.post("/api/workflows", createWorkflow);
  app.get("/api/workflows/:id", getWorkflowState);
  app.put("/api/workflows/:id", putWorkflowState);
  app.delete("/api/workflows/:id", deleteWorkflow);

  return app;
}
