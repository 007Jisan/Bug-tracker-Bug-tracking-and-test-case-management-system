const express = require('express');
const router = express.Router();

// Basic route to prevent server crash
router.get('/', (req, res) => {
    res.status(200).json({ message: "Dashboard API is running perfectly" });
});

module.exports = router;