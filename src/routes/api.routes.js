const express = require('express');
const router = express.Router();
const dbService = require('../services/db.service');
const scoringService = require('../services/scoring.service');

router.get('/customers', async (req, res) => {
  try {
    const customers = await dbService.getCustomers();
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/customers/:id/score', async (req, res) => {
  try {
    const customer = await dbService.getCustomerById(req.params.id);
    const score = scoringService.scoreCustomer(customer);
    res.json({ score });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
