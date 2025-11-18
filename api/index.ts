// API handler for Vercel (serverless functions)
export default function handler(req: any, res: any) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }
  
  // Handle different API routes
  const { pathname } = new URL(req.url, `http://${req.headers.host}`);
  
  if (pathname === '/api/ping') {
    res.status(200).json({ message: 'ping' });
    return;
  }
  
  if (pathname === '/api/demo') {
    res.status(200).json({ 
      message: 'Hello from Vercel!',
      timestamp: new Date().toISOString()
    });
    return;
  }
  
  if (pathname.startsWith('/api/workflows')) {
    // Mock workflow data for Vercel
    if (req.method === 'GET' && pathname === '/api/workflows') {
      res.status(200).json({
        workflows: [
          {
            id: '1',
            name: 'Petrobras EM process Plant1',
            description: 'Entity matching workflow for Petrobras plant',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: '2',
            name: 'Diagram parsing workflow',
            description: 'P&ID diagram analysis workflow',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ]
      });
      return;
    }
    
    if (req.method === 'GET' && pathname.match(/^\/api\/workflows\/[^\/]+$/)) {
      const workflowId = pathname.split('/').pop();
      
      // Return template workflow data based on ID
      if (workflowId === '1') {
        // Petrobras EM process Plant1 - based on the Entity Matching ML Pipeline
        res.status(200).json({
          id: '1',
          name: 'Petrobras EM process Plant1',
          nodes: [
            {
              "id": "entity-matching-ml-train-1758806100750",
              "type": "entity-matching-ml-train",
              "x": 937.757379568681,
              "y": 844.1800111126248,
              "width": 300,
              "height": 113,
              "data": {
                "label": "EM (ML - train)",
                "taskType": {
                  "id": "entity-matching-ml-train",
                  "name": "Entity matching (ML - train)",
                  "description": "Train ML models for entity matching",
                  "icon": "entity-matching",
                  "bgColor": "#F0F4FF",
                  "borderColor": "#C7D2FE",
                  "textColor": "#4338CA"
                },
                "title": "TS->Assets_IAA_Train",
                "uuid": "422f2ca5-469c-4ca6-bd32-2069d92060a1",
                "skipOnFail": true,
                "subText": "model info?"
              }
            },
            {
              "id": "entity-matching-ml-predict-1758806103418",
              "type": "entity-matching-ml-predict",
              "x": 1452.8146761390774,
              "y": 289.041878541053,
              "width": 300,
              "height": 113,
              "data": {
                "label": "EM (ML - predict)",
                "taskType": {
                  "id": "entity-matching-ml-predict",
                  "name": "Entity matching (ML - predict)",
                  "description": "Use trained ML models for entity matching",
                  "icon": "entity-matching",
                  "bgColor": "#F0F4FF",
                  "borderColor": "#C7D2FE",
                  "textColor": "#4338CA"
                },
                "title": "TS->Assets_IAA_predict",
                "uuid": "33227b4f-b120-4ebe-94ed-8636f8822a09",
                "skipOnFail": true,
                "subText": "827 assets"
              }
            },
            {
              "id": "quick-action-data-input-output-1758806477165",
              "type": "quick-action-data-input-output",
              "x": -180.27792416046412,
              "y": 911.6490919335602,
              "width": 300,
              "height": 113,
              "data": {
                "label": "Data input/output",
                "taskType": {
                  "id": "quick-action-data-input-output",
                  "name": "Data input/output",
                  "description": "Configure data connections",
                  "icon": "data-models",
                  "bgColor": "#2A2B32",
                  "borderColor": "#3A3B47",
                  "textColor": "#FFFFFF"
                },
                "title": "Demo-12345.....lorem-ABC123456789",
                "uuid": "77e39a18-f258-4721-8824-7a3f81713790",
                "skipOnFail": true,
                "subText": "90 files"
              }
            },
            {
              "id": "quick-action-trigger-1758806500969",
              "type": "quick-action-trigger",
              "x": -17.137269981944172,
              "y": 157.9263454834494,
              "width": 300,
              "height": 113,
              "data": {
                "label": "Trigger",
                "taskType": {
                  "id": "quick-action-trigger",
                  "name": "Trigger",
                  "description": "Set up workflow triggers",
                  "icon": "lightning",
                  "bgColor": "#2A2B32",
                  "borderColor": "#3A3B47",
                  "textColor": "#FFFFFF"
                },
                "title": "Trigger: new files of P&ID type on plant1",
                "uuid": "c7051813-3eef-4135-bfdc-c78619490eee",
                "skipOnFail": true,
                "subText": "Currently: 98.229 files"
              }
            }
          ],
          "dataCards": [],
          "connections": [
            {
              "id": "quick-action-data-input-output-1758806477165-right->entity-matching-ml-train-1758806100750-left-1758806483602",
              "sourceId": "quick-action-data-input-output-1758806477165",
              "targetId": "entity-matching-ml-train-1758806100750",
              "sourceSide": "right",
              "targetSide": "left"
            },
            {
              "id": "entity-matching-ml-train-1758806100750-right->entity-matching-ml-predict-1758806103418-left-1758826713509",
              "sourceId": "entity-matching-ml-train-1758806100750",
              "targetId": "entity-matching-ml-predict-1758806103418",
              "sourceSide": "right",
              "targetSide": "left"
            },
            {
              "id": "quick-action-trigger-1758806500969-right->entity-matching-ml-predict-1758806103418-left-1758824410832",
              "sourceId": "quick-action-trigger-1758806500969",
              "targetId": "entity-matching-ml-predict-1758806103418",
              "sourceSide": "right",
              "targetSide": "left"
            }
          ],
          "pan": {
            "x": 138.76913870684655,
            "y": 45.6730636512101
          },
          "zoom": 0.5358703330958388,
          "updatedAt": new Date().toISOString()
        });
        return;
      }
      
      if (workflowId === '2') {
        // Diagram parsing workflow - simpler template
        res.status(200).json({
          id: '2',
          name: 'Diagram parsing workflow',
          nodes: [
            {
              "id": "diagram-parsing-1758806100750",
              "type": "diagram-parsing",
              "x": 200,
              "y": 200,
              "width": 300,
              "height": 113,
              "data": {
                "label": "Diagram parsing",
                "taskType": {
                  "id": "diagram-parsing",
                  "name": "Diagram parsing",
                  "description": "Parse vectors in diagrams",
                  "icon": "diagram-parsing",
                  "bgColor": "#6929C4",
                  "borderColor": "#6929C4",
                  "textColor": "#6929C4"
                },
                "title": "P&ID Analysis",
                "uuid": "diagram-parsing-uuid",
                "skipOnFail": true,
                "subText": "912 files parsed"
              }
            }
          ],
          "dataCards": [],
          "connections": [],
          "pan": { "x": 0, "y": 0 },
          "zoom": 1,
          "updatedAt": new Date().toISOString()
        });
        return;
      }
      
      // Default empty workflow for other IDs
      res.status(200).json({
        id: workflowId,
        name: `Workflow ${workflowId}`,
        nodes: [],
        connections: [],
        pan: { x: 0, y: 0 },
        zoom: 1,
        updatedAt: new Date().toISOString()
      });
      return;
    }
    
    if (req.method === 'POST' && pathname === '/api/workflows') {
      res.status(201).json({
        id: Date.now().toString(),
        name: req.body?.name || 'New Workflow',
        description: req.body?.description || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      return;
    }
    
    if (req.method === 'PUT' && pathname.match(/^\/api\/workflows\/[^\/]+$/)) {
      res.status(200).json({
        success: true,
        message: 'Workflow updated successfully'
      });
      return;
    }
    
    if (req.method === 'DELETE' && pathname.match(/^\/api\/workflows\/[^\/]+$/)) {
      res.status(200).json({
        success: true,
        message: 'Workflow deleted successfully'
      });
      return;
    }
  }
  
  // Default 404 for unmatched API routes
  res.status(404).json({ error: 'API route not found' });
}
