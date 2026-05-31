const express = require("express");

const router = express.Router();

const auth = require("../middleware/auth");

router.get(
  "/profile",
  auth,
  (req, res) => {
    res.json({
      message: "Protected Route Works",
      user: req.user
    });
  }
);

module.exports = router;