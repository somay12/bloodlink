import BloodRequest from '../models/BloodRequest.js';
import Camp from '../models/Camp.js';
import Donation from '../models/Donation.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

const getStats = asyncHandler(async (req, res) => {
  const [donors, openRequests, fulfilledRequests, completedDonations, camps] =
    await Promise.all([
      User.countDocuments({ role: 'donor' }),
      BloodRequest.countDocuments({ status: 'open' }),
      BloodRequest.countDocuments({ status: 'fulfilled' }),
      Donation.countDocuments({ status: 'completed' }),
      Camp.countDocuments(),
    ]);

  res.json({
    success: true,
    data: {
      donors,
      openRequests,
      fulfilledRequests,
      completedDonations,
      camps,
    },
    message: 'Platform statistics retrieved',
  });
});

export { getStats };
