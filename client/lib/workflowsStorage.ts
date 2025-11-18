import { WorkflowState, WorkflowMetadata } from '@shared/api';

const WORKFLOW_STORAGE_KEY = 'workflows';
const WORKFLOW_STATE_KEY = (id: string) => `workflow-state:${id}`;

// Get all workflow metadata from localStorage
export function getAllWorkflows(): WorkflowMetadata[] {
  try {
    const stored = localStorage.getItem(WORKFLOW_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

// Save workflow metadata to localStorage
export function saveWorkflowMetadata(workflow: WorkflowMetadata): void {
  try {
    const workflows = getAllWorkflows();
    const existingIndex = workflows.findIndex(w => w.id === workflow.id);
    
    if (existingIndex >= 0) {
      workflows[existingIndex] = workflow;
    } else {
      workflows.push(workflow);
    }
    
    localStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify(workflows));
  } catch (error) {
    console.error('Failed to save workflow metadata:', error);
  }
}

// Get workflow state from localStorage
export function getWorkflowState(id: string): WorkflowState | null {
  try {
    const stored = localStorage.getItem(WORKFLOW_STATE_KEY(id));
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

// Save workflow state to localStorage
export function saveWorkflowState(state: WorkflowState): void {
  try {
    const now = new Date().toISOString();
    const stateWithTimestamp = { ...state, updatedAt: now };
    
    // Save the workflow state
    localStorage.setItem(WORKFLOW_STATE_KEY(state.id), JSON.stringify(stateWithTimestamp));
    
    // Update metadata
    const metadata: WorkflowMetadata = {
      id: state.id,
      name: state.name || `Workflow ${state.id}`,
      revisions: 1,
      type: 'Workflow',
      lastEdited: now,
      created: now,
      owner: 'You',
      tags: ['Local']
    };
    
    saveWorkflowMetadata(metadata);
  } catch (error) {
    console.error('Failed to save workflow state:', error);
  }
}

// Create new workflow
export function createNewWorkflow(name?: string): WorkflowMetadata {
  const id = Date.now().toString();
  const now = new Date().toISOString();
  
  const metadata: WorkflowMetadata = {
    id,
    name: name || `New Workflow`,
    revisions: 1,
    type: 'New',
    lastEdited: now,
    created: now,
    owner: 'You',
    tags: ['New', 'Local']
  };
  
  // Create empty workflow state
  const state: WorkflowState = {
    id,
    name: metadata.name,
    nodes: [],
    dataCards: [],
    connections: [],
    pan: { x: 0, y: 0 },
    zoom: 1,
    updatedAt: now
  };
  
  saveWorkflowState(state);
  return metadata;
}

// Delete workflow
export function deleteWorkflow(id: string): boolean {
  try {
    // Remove workflow state
    localStorage.removeItem(WORKFLOW_STATE_KEY(id));
    
    // Remove from metadata list
    const workflows = getAllWorkflows();
    const filtered = workflows.filter(w => w.id !== id);
    localStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify(filtered));
    
    return true;
  } catch (error) {
    console.error('Failed to delete workflow:', error);
    return false;
  }
}