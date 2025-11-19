const mongoose = require('mongoose');

const accessControlSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetUserType: {
    type: String,
    required: true,
    enum: ['doctor', 'pharmacy']
  },
  granted: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('AccessControl', accessControlSchema);