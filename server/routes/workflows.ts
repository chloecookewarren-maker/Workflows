import { RequestHandler } from "express";
import fs from "fs";
import path from "path";
import { WorkflowMetadata, WorkflowListResponse, CreateWorkflowRequest, WorkflowState } from "@shared/api";

const isServerless = !!process.env.NETLIFY || !!process.env.AWS_LAMBDA_FUNCTION_NAME || !!process.env.LAMBDA_TASK_ROOT;
const baseDir = isServerless ?
  path.resolve("/tmp", "workflows") :
  path.resolve(process.cwd(), "server", "data", "workflows");

function ensureDir() {
  try {
    fs.mkdirSync(baseDir, { recursive: true });
  } catch {}
}

function filePath(id: string) {
  ensureDir();
  return path.join(baseDir, `${id}.json`);
}

function generateWorkflowId(): string {
  // Get all existing workflow files to find the highest ID
  ensureDir();
  try {
    const files = fs.readdirSync(baseDir).filter(f => f.endsWith('.json'));
    const ids = files.map(f => parseInt(f.replace('.json', ''))).filter(id => !isNaN(id));
    const maxId = Math.max(0, ...ids);
    return (maxId + 1).toString();
  } catch {
    return '1';
  }
}

function extractWorkflowMetadata(workflowState: WorkflowState): WorkflowMetadata {
  // Try to infer meaningful metadata from the workflow state
  const nodeCount = workflowState.nodes?.length || 0;
  const hasEntityMatching = workflowState.nodes?.some(n => n.type.includes('entity-matching'));
  const hasTrigger = workflowState.nodes?.some(n => n.type.includes('trigger'));
  
  // Determine workflow type based on content
  let type = 'Workflow';
  let tags = ['Workflow'];
  
  if (hasEntityMatching) {
    type = 'Entity Matching';
    tags = ['Entity Matching'];
  } else if (hasTrigger) {
    type = 'Automation';
    tags = ['Automation'];
  }
  
  // Use the name from the workflow state, or generate a fallback
  const name = workflowState.name || `Workflow ${workflowState.id}`;
  
  const updatedAt = workflowState.updatedAt ? new Date(workflowState.updatedAt) : new Date();
  const lastEdited = updatedAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  return {
    id: workflowState.id,
    name,
    revisions: 1, // Could be enhanced to track actual revisions
    type,
    lastEdited,
    created: lastEdited, // Could track creation date separately
    owner: 'GR', // Could be enhanced to track actual owner
    tags
  };
}

export const getWorkflowState: RequestHandler = (req, res) => {
  try {
    const { id } = req.params as { id: string };
    const fp = filePath(id);
    if (!fs.existsSync(fp)) {
      res.status(204).end();
      return;
    }
    const raw = fs.readFileSync(fp, "utf-8");
    const json = JSON.parse(raw);
    res.status(200).json(json);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("getWorkflowState error", err);
    res.status(500).json({ error: "Failed to load workflow state" });
  }
};

export const putWorkflowState: RequestHandler = (req, res) => {
  try {
    const { id } = req.params as { id: string };
    const state = req.body ?? {};
    const payload = {
      id,
      ...state,
      updatedAt: new Date().toISOString(),
    };
    const fp = filePath(id);
    fs.writeFileSync(fp, JSON.stringify(payload, null, 2), "utf-8");
    res.status(200).json({ ok: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("putWorkflowState error", err);
    res.status(500).json({ error: "Failed to save workflow state" });
  }
};

export const listWorkflows: RequestHandler = (req, res) => {
  try {
    ensureDir();
    const files = fs.readdirSync(baseDir).filter(f => f.endsWith('.json'));
    const workflows: WorkflowMetadata[] = [];
    
    for (const file of files) {
      try {
        const fp = path.join(baseDir, file);
        const raw = fs.readFileSync(fp, "utf-8");
        const workflowState: WorkflowState = JSON.parse(raw);
        const metadata = extractWorkflowMetadata(workflowState);
        workflows.push(metadata);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(`Error reading workflow file ${file}:`, err);
        // Skip corrupted files
      }
    }
    
    // Sort by ID for consistent ordering
    workflows.sort((a, b) => parseInt(a.id) - parseInt(b.id));
    
    const response: WorkflowListResponse = { workflows };
    res.status(200).json(response);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("listWorkflows error", err);
    res.status(500).json({ error: "Failed to list workflows" });
  }
};

export const createWorkflow: RequestHandler = (req, res) => {
  try {
    const createRequest: CreateWorkflowRequest = req.body ?? {};
    const id = generateWorkflowId();
    
    // Create empty workflow state
    const now = new Date().toISOString();
    const workflowState: WorkflowState = {
      id,
      nodes: [],
      dataCards: [],
      connections: [],
      pan: { x: 0, y: 0 },
      zoom: 1,
      updatedAt: now
    };
    
    // Save to file
    const fp = filePath(id);
    fs.writeFileSync(fp, JSON.stringify(workflowState, null, 2), "utf-8");
    
    // Return the metadata
    const metadata = extractWorkflowMetadata(workflowState);
    // Override with any provided metadata
    if (createRequest.name) metadata.name = createRequest.name;
    if (createRequest.type) metadata.type = createRequest.type;
    if (createRequest.tags) metadata.tags = createRequest.tags;
    
    res.status(201).json(metadata);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("createWorkflow error", err);
    res.status(500).json({ error: "Failed to create workflow" });
  }
};

export const deleteWorkflow: RequestHandler = (req, res) => {
  try {
    const { id } = req.params as { id: string };
    const fp = filePath(id);
    
    // Check if file exists
    if (!fs.existsSync(fp)) {
      res.status(404).json({ error: "Workflow not found" });
      return;
    }
    
    // Delete the file
    fs.unlinkSync(fp);
    
    res.status(200).json({ ok: true, message: "Workflow deleted successfully" });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("deleteWorkflow error", err);
    res.status(500).json({ error: "Failed to delete workflow" });
  }
};
