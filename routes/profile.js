/**
 * @swagger
 * tags:
 *   name: Profile
 *   description: User profile management
 */

const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const profileService = require("../services/profileService");

/**
 * @swagger
 * /profile/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/User'
 *                 - $ref: '#/components/schemas/Profile'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/me", auth(["patient", "doctor", "pharmacy"]), async (req, res) => {
  try {
    const profile = await profileService.getProfile(req.user.id);
    res.json(profile);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/**
 * @swagger
 * /profile/update:
 *   put:
 *     summary: Update current user profile
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: "John Doe"
 *               age:
 *                 type: integer
 *                 example: 35
 *               gender:
 *                 type: string
 *                 example: "male"
 *               contact:
 *                 type: string
 *                 example: "+1234567890"
 *               additionalInfo:
 *                 type: string
 *                 example: "Additional medical information"
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/User'
 *                 - $ref: '#/components/schemas/Profile'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put("/update", auth(["patient", "doctor", "pharmacy"]), async (req, res) => {
  try {
    const profile = await profileService.updateProfile(req.user.id, req.body);
    res.json(profile);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;