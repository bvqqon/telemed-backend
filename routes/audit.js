/**
 * @swagger
 * tags:
 *   name: Audit
 *   description: Blockchain audit access
 */

const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const audit = require("../services/auditService");

/**
 * @swagger
 * /audit:
 *   post:
 *     summary: Add audit log entry
 *     tags: [Audit]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [action]
 *             properties:
 *               action:
 *                 type: string
 *                 example: "custom_action"
 *     responses:
 *       200:
 *         description: Audit log added successfully
 */
router.post("/", auth(["patient", "doctor", "pharmacy"]), async (req, res) => {
  try {
    const { action } = req.body;
    if (!action) {
      return res.status(400).json({ error: "Action is required" });
    }
    
    const txHash = await audit.log(req.user.email, action);
    
    res.json({ 
      message: "Audit log added successfully",
      transactionHash: txHash,
      user: req.user.email,
      action: action
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/**
 * @swagger
 * /audit/entries:
 *   get:
 *     summary: Get total audit entries count
 *     tags: [Audit]
 *     security:
 *       - bearerAuth: []
 */
router.get("/entries", auth(["patient", "doctor", "pharmacy"]), async (req, res) => {
  try {
    const total = await audit.getTotalEntries();
    res.json({ 
      totalEntries: total,
      message: `Total ${total} audit entries in blockchain`
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/**
 * @swagger
 * /audit/entry/{id}:
 *   get:
 *     summary: Get specific audit entry by ID
 *     tags: [Audit]
 *     security:
 *       - bearerAuth: []
 */
router.get("/entry/:id", auth(["patient", "doctor", "pharmacy"]), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const entry = await audit.getEntry(id);
    res.json(entry);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/user/:id", auth(["patient", "doctor", "pharmacy"]), async (req, res) => {
  try {
    const total = await audit.getTotalEntries();
    res.json({
      message: `User ${req.params.id} audit logs are stored on blockchain`,
      totalEntries: total,
      note: "Use /audit/entry/{id} to get specific entries"
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;