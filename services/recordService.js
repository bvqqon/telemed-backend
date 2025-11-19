const MedicalRecord = require("../models/MedicalRecord");

module.exports = {
  async create(patientId, doctorId, diagnosis, notes) {
    const record = new MedicalRecord({
      patientId,
      doctorId,
      diagnosis,
      notes,
      date: Date.now()
    });

    await record.save();
    return record;
  },

  async list(patientId) {
    const records = await MedicalRecord.find({ patientId })
      .populate('doctorId', 'email')
      .sort({ date: -1 });
    return records;
  }
};