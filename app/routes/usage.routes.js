const express = require("express");

const {
  createUsage,
  getCurrentUsage,
  getBillingSummary,
} = require("../controllers/usage.controller");

const router = express.Router();

router.post("/usage", createUsage);

router.get(
  "/users/:id/current-usage",
  getCurrentUsage
);

router.get(
  "/users/:id/billing-summary",
  getBillingSummary
);

module.exports = router;       