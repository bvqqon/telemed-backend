/**
 * @swagger
 * tags:
 *   name: Records
 *   description: Medical records operations
 */

const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const recordService = require("../services/recordService");
const audit = require("../services/auditService");

/**
 * @swagger
 * /records:
 *   post:
 *     summary: Create medical record (doctor only)
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [patientId, diagnosis, notes]
 *             properties:
 *               patientId: { type: number }
 *               diagnosis: { type: string }
 *               notes: { type: string }
 */
router.post("/", auth(["doctor"]), async (req, res) => {
  try {
    const { patientId, diagnosis, notes } = req.body;

    const record = recordService.create(
      patientId,
      req.user.id,
      diagnosis,
      notes
    );

    await audit.log(req.user.email, "create_record");

    res.json(record);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/**
 * @swagger
 * /records/{id}:
 *   get:
 *     summary: Get patient's medical records
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Patient ID
 *         required: true
 *         schema: { type: number }
 */
router.get("/:id", auth(["patient", "doctor"]), async (req, res) => {
  try {
    const list = recordService.list(req.params.id);

    await audit.log(req.user.email, "view_record");

    res.json(list);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;
