const Appointment = require("../models/Appointment");

module.exports = {
  async create(doctorId, patientId, date, time, notes) {
    const appointment = new Appointment({
      doctorId,
      patientId,
      date,
      time,
      notes: notes || "",
      status: "scheduled"
    });

    await appointment.save();
    return appointment;
  },

  async getUserAppointments(userId, userRole) {
    let query = {};
    
    if (userRole === "doctor") {
      query.doctorId = userId;
    } else if (userRole === "patient") {
      query.patientId = userId;
    }

    const appointments = await Appointment.find(query)
      .populate('doctorId', 'email')
      .populate('patientId', 'email')
      .sort({ date: 1, time: 1 });

    return appointments;
  }
};