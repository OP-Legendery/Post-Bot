const express = require('express');
const router = express.Router();
const WorkflowEngine = require('../engine/WorkflowEngine');
const fs = require('fs');
const path = require('path');

router.post('/trigger/:name', async (req, res) => {
  const workflowName = req.params.name;
  const workflowPath = path.join(__dirname, '../workflows', `${workflowName}.json`);

  if (!fs.existsSync(workflowPath)) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  try {
    const workflowJson = JSON.parse(fs.readFileSync(workflowPath, 'utf8'));
    const engine = new WorkflowEngine(workflowJson);
    await engine.execute();
    res.json({ message: 'Workflow triggered successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
