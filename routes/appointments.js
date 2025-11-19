/**
 * @swagger
 * tags:
 *   name: Appointments
 *   description: Medical appointments management
 */

const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const appointmentService = require("../services/appointmentService");
const audit = require("../services/auditService");

/**
 * @swagger
 * /appointments:
 *   post:
 *     summary: Create appointment (doctor only)
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [patientId, date, time]
 *             properties:
 *               patientId:
 *                 type: integer
 *                 example: 1
 *               date:
 *                 type: string
 *                 example: "2024-01-15"
 *               time:
 *                 type: string
 *                 example: "14:30"
 *               notes:
 *                 type: string
 *                 example: "Regular checkup"
 *     responses:
 *       200:
 *         description: Appointment created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Appointment'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - doctors only
 *   get:
 *     summary: Get user appointments
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of appointments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Appointment'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/", auth(["doctor"]), async (req, res) => {
  try {
    const { patientId, date, time, notes } = req.body;
    
    if (!patientId || !date || !time) {
      return res.status(400).json({ error: "patientId, date and time required" });
    }

    const appointment = await appointmentService.create(req.user.id, patientId, date, time, notes);
    await audit.log(req.user.email, "create_appointment");
    
    res.json(appointment);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.get("/", auth(["patient", "doctor"]), async (req, res) => {
  try {
    const appointments = await appointmentService.getUserAppointments(req.user.id, req.user.role);
    res.json(appointments);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;