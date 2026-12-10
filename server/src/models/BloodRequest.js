import mongoose from 'mongoose';
import geoPointSchema from './geoPoint.js';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const bloodRequestSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    patientName: String,
    bloodGroup: { type: String, enum: bloodGroups },
    units: { type: Number, min: 1, required: true },
    urgency: { type: String, enum: ['normal', 'urgent', 'critical'] },
    hospital: String,
    city: String,
    location: geoPointSchema,
    neededBy: Date,
    status: {
      type: String,
      enum: ['open', 'fulfilled', 'closed'],
      default: 'open',
    },
    responses: [
      {
        donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        message: String,
        date: { type: Date, default: Date.now },
        status: {
          type: String,
          enum: ['pending', 'accepted', 'declined'],
          default: 'pending',
        },
      },
    ],
  },
  { timestamps: true }
);

bloodRequestSchema.index({ bloodGroup: 1 });
bloodRequestSchema.index({ city: 1 });
bloodRequestSchema.index({ status: 1 });
bloodRequestSchema.index({ urgency: 1 });
bloodRequestSchema.index({ location: '2dsphere' });

const BloodRequest = mongoose.model('BloodRequest', bloodRequestSchema);

export default BloodRequest;
