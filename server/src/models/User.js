import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import geoPointSchema from './geoPoint.js';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['donor', 'requester', 'admin'],
      default: 'donor',
    },
    phone: String,
    consentAcceptedAt: Date,
    consentVersion: String,
    bloodGroup: { type: String, enum: bloodGroups },
    city: String,
    state: String,
    location: geoPointSchema,
    dob: Date,
    weight: Number,
    isAvailable: { type: Boolean, default: true },
    lastDonationDate: Date,
    isVerified: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

userSchema.index({ location: '2dsphere' });

userSchema.virtual('age').get(function getAge() {
  if (!this.dob) return null;

  const today = new Date();
  let age = today.getFullYear() - this.dob.getFullYear();
  const birthdayHasPassed =
    today.getMonth() > this.dob.getMonth() ||
    (today.getMonth() === this.dob.getMonth() && today.getDate() >= this.dob.getDate());

  if (!birthdayHasPassed) age -= 1;
  return age;
});

userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('passwordHash')) return;
  this.passwordHash = await bcrypt.hash(this.passwordHash, 10);
});

const User = mongoose.model('User', userSchema);

export default User;
