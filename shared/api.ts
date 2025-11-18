/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

// Workflow editor shared payloads
export type Side = "left" | "right";

export interface ConnectionPayload {
  id: string;
  sourceId: string;
  targetId: string;
  sourceSide: Side;
  targetSide: Side;
}

export interface CanvasNodePayload {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  data: {
    label: string;
    taskType: any;
    title: string;
    uuid: string;
    skipOnFail: boolean;
    subText?: string;
  };
}

export interface DataCardPayload {
  id: string;
  type: "input" | "output";
  parentNodeId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  data: {
    label: string;
    dataType: string;
    subText?: string;
  };
}

export interface PanZoom {
  pan: { x: number; y: number };
  zoom: number;
}

export interface WorkflowState extends PanZoom {
  id: string;
  name?: string;
  nodes: CanvasNodePayload[];
  dataCards: DataCardPayload[];
  connections: ConnectionPayload[];
  updatedAt?: string;
}

// Workflow metadata for listing page
export interface WorkflowMetadata {
  id: string;
  name: string;
  revisions: number;
  type: string;
  lastEdited: string;
  created: string;
  owner: string;
  tags: string[];
}

// API responses
export interface WorkflowListResponse {
  workflows: WorkflowMetadata[];
}

export interface CreateWorkflowRequest {
  name?: string;
  type?: string;
  tags?: string[];
}
