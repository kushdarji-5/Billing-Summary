const express = require("express");
const { createSubscription } =
  require("../controllers/subscription.controller");
const router = express.Router();

router.post("/createSubscription", createSubscription);

module.exports = router;