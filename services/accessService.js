const AccessControl = require("../models/AccessControl");

module.exports = {
  async grantAccess(patientId, targetUserId, targetUserType) {
    let access = await AccessControl.findOne({
      patientId,
      targetUserId
    });
    
    if (access) {
      access.granted = true;
      await access.save();
      return access;
    }

    access = new AccessControl({
      patientId,
      targetUserId,
      targetUserType,
      granted: true
    });

    await access.save();
    return access;
  },

  async revokeAccess(patientId, targetUserId) {
    const access = await AccessControl.findOne({
      patientId,
      targetUserId
    });
    
    if (!access) {
      throw new Error("Access control not found");
    }

    access.granted = false;
    await access.save();
    return access;
  },

  async getAccessList(patientId) {
    const accessList = await AccessControl.find({ patientId })
      .populate('targetUserId', 'email role');
    return accessList;
  },

  async checkAccess(patientId, requesterId) {
    const access = await AccessControl.findOne({
      patientId,
      targetUserId: requesterId,
      granted: true
    });
    return !!access;
  }
};