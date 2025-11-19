/**
 * @swagger
 * tags:
 *   name: Access
 *   description: Data access control management
 */

const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const accessService = require("../services/accessService");
const audit = require("../services/auditService");

/**
 * @swagger
 * /access/grant:
 *   post:
 *     summary: Grant access to patient data (patient only)
 *     tags: [Access]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [targetUserId, targetUserType]
 *             properties:
 *               targetUserId:
 *                 type: integer
 *                 example: 2
 *               targetUserType:
 *                 type: string
 *                 enum: [doctor, pharmacy]
 *                 example: "doctor"
 *     responses:
 *       200:
 *         description: Access granted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AccessControl'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - patients only
 */
router.post("/grant", auth(["patient"]), async (req, res) => {
  try {
    const { targetUserId, targetUserType } = req.body;
    
    if (!targetUserId || !targetUserType) {
      return res.status(400).json({ error: "targetUserId and targetUserType required" });
    }

    const access = await accessService.grantAccess(req.user.id, targetUserId, targetUserType);
    await audit.log(req.user.email, "grant_access");
    
    res.json(access);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/**
 * @swagger
 * /access/revoke:
 *   post:
 *     summary: Revoke access to patient data (patient only)
 *     tags: [Access]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [targetUserId]
 *             properties:
 *               targetUserId:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Access revoked successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/revoke", auth(["patient"]), async (req, res) => {
  try {
    const { targetUserId } = req.body;
    
    if (!targetUserId) {
      return res.status(400).json({ error: "targetUserId required" });
    }

    await accessService.revokeAccess(req.user.id, targetUserId);
    await audit.log(req.user.email, "revoke_access");
    
    res.json({ message: "Access revoked successfully" });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/**
 * @swagger
 * /access/list:
 *   get:
 *     summary: Get list of access permissions (patient only)
 *     tags: [Access]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of access permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/AccessControl'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/list", auth(["patient"]), async (req, res) => {
  try {
    const accessList = await accessService.getAccessList(req.user.id);
    res.json(accessList);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;