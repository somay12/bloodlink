import mongoose from 'mongoose';

const campSchema = new mongoose.Schema(
  {
    title: String,
    organizer: String,
    venue: String,
    city: String,
    date: Date,
    timeSlot: String,
    registeredDonors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

const Camp = mongoose.model('Camp', campSchema);

export default Camp;
