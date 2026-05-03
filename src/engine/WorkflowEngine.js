const { VM } = require('vm2');
const axios = require('axios');
const dbService = require('../services/db.service');

class WorkflowEngine {
  constructor(workflowJson) {
    this.workflow = workflowJson;
    this.nodes = new Map(workflowJson.nodes.map(node => [node.name, node]));
    this.connections = workflowJson.connections;
  }

  async execute() {
    // Find trigger nodes
    const triggerNodes = this.workflow.nodes.filter(node => 
      node.type === 'n8n-nodes-base.scheduleTrigger' || 
      node.type === 'n8n-nodes-base.webhook'
    );

    for (const trigger of triggerNodes) {
      await this.executeNode(trigger.name, {});
    }
  }

  async executeNode(nodeName, inputData) {
    const node = this.nodes.get(nodeName);
    if (!node) return;

    let outputData = inputData;

    console.log(`Executing node: ${node.name} (${node.type})`);

    try {
      switch (node.type) {
        case 'n8n-nodes-base.code':
          outputData = await this.executeCodeNode(node, inputData);
          break;
        case 'n8n-nodes-base.httpRequest':
          outputData = await this.executeHttpRequestNode(node, inputData);
          break;
        case 'n8n-nodes-base.supabase':
          outputData = await this.executeSupabaseNode(node, inputData);
          break;
        case 'n8n-nodes-base.splitInBatches':
          outputData = await this.executeSplitInBatchesNode(node, inputData);
          break;
        default:
          console.warn(`Node type ${node.type} not supported yet.`);
      }
    } catch (error) {
      console.error(`Error executing node ${nodeName}:`, error);
      return;
    }

    // Follow connections
    const nodeConnections = this.connections[nodeName];
    if (nodeConnections && nodeConnections.main) {
      for (const connection of nodeConnections.main[0]) {
        await this.executeNode(connection.node, outputData);
      }
    }
  }

  async executeCodeNode(node, inputData) {
    const vm = new VM({
      timeout: 1000,
      sandbox: { items: inputData }
    });
    return vm.run(node.parameters.jsCode || node.parameters.code);
  }

  async executeHttpRequestNode(node, inputData) {
    const response = await axios({
      method: node.parameters.requestMethod || 'GET',
      url: node.parameters.url,
      data: node.parameters.bodyParameters,
      headers: node.parameters.headerParameters
    });
    return response.data;
  }

  async executeSupabaseNode(node, inputData) {
    // Mapping n8n supabase node to our dbService
    const operation = node.parameters.operation;
    const table = node.parameters.table;
    // Simplified mapping
    return { status: 'success', message: `Simulated ${operation} on ${table}` };
  }

  async executeSplitInBatchesNode(node, inputData) {
    // Simplified loop handling
    return inputData; 
  }
}

module.exports = WorkflowEngine;
