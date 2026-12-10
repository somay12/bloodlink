import { query } from 'express-validator';
import Donation from '../models/Donation.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { checkEligibility } from '../utils/eligibility.js';
import escapeRegex from '../utils/escapeRegex.js';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const donorListValidation = [
  query('bloodGroup').optional().isIn(bloodGroups).withMessage('Blood group is invalid'),
  query('city').optional().isString().withMessage('City must be a string'),
  query('available')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('Available must be true or false')
    .bail()
    .toBoolean(),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').bail().toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Limit must be a positive integer')
    .bail()
    .toInt(),
];

const nearbyValidation = [
  query('lng')
    .exists()
    .withMessage('Longitude is required')
    .bail()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180')
    .bail()
    .toFloat(),
  query('lat')
    .exists()
    .withMessage('Latitude is required')
    .bail()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90')
    .bail()
    .toFloat(),
  query('radius')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('Radius must be greater than zero')
    .bail()
    .toFloat(),
  query('bloodGroup').optional().isIn(bloodGroups).withMessage('Blood group is invalid'),
];

const toPublicDonor = (donor) => ({
  _id: donor._id,
  name: donor.name,
  bloodGroup: donor.bloodGroup,
  city: donor.city,
  state: donor.state,
  isAvailable: donor.isAvailable,
  lastDonationDate: donor.lastDonationDate,
  eligible: checkEligibility({
    dob: donor.dob,
    weight: donor.weight,
    lastDonationDate: donor.lastDonationDate,
  }).eligible,
});

const listDonors = asyncHandler(async (req, res) => {
  const { bloodGroup, city, available } = req.query;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const filter = { role: 'donor', isBlocked: false };

  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (city) filter.city = new RegExp(escapeRegex(city.trim()), 'i');
  if (available !== undefined) filter.isAvailable = available;

  const [donors, total] = await Promise.all([
    User.find(filter)
      .select('_id name bloodGroup city state isAvailable lastDonationDate dob weight')
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      donors: donors.map(toPublicDonor),
      total,
      page,
      pages: Math.ceil(total / limit),
    },
    message: 'Donors retrieved',
  });
});

const listNearbyDonors = asyncHandler(async (req, res) => {
  const { lng, lat, radius = 10, bloodGroup } = req.query;
  const filter = {
    role: 'donor',
    isBlocked: false,
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [Number(lng), Number(lat)],
        },
        $maxDistance: Number(radius) * 1000,
      },
    },
  };

  if (bloodGroup) filter.bloodGroup = bloodGroup;

  const donors = await User.find(filter)
    .select('_id name bloodGroup city state isAvailable lastDonationDate dob weight')
    .lean();

  res.json({
    success: true,
    data: { donors: donors.map(toPublicDonor) },
    message: 'Nearby donors retrieved',
  });
});

const toggleAvailability = asyncHandler(async (req, res) => {
  req.user.isAvailable = !req.user.isAvailable;
  await req.user.save();

  res.json({
    success: true,
    data: { isAvailable: req.user.isAvailable },
    message: 'Availability updated',
  });
});

const requestDonorContact = asyncHandler(async (req, res) => {
  const donor = await User.findOne({
    _id: req.params.id,
    role: 'donor',
    isBlocked: false,
  }).select('phone isAvailable');

  if (!donor) {
    const error = new Error('Donor not found');
    error.statusCode = 404;
    throw error;
  }

  if (!donor.isAvailable) {
    const error = new Error('Donor is not currently available');
    error.statusCode = 409;
    throw error;
  }

  if (!donor.phone) {
    const error = new Error('Donor has no phone number available');
    error.statusCode = 404;
    throw error;
  }

  res.json({
    success: true,
    data: { phone: donor.phone },
    message: 'Donor contact retrieved',
  });
});

const getDonationHistory = asyncHandler(async (req, res) => {
  const donations = await Donation.find({ donor: req.user._id })
    .populate('request', 'patientName bloodGroup hospital city neededBy')
    .populate('camp', 'title venue city date')
    .sort({ date: -1, createdAt: -1 });

  res.json({
    success: true,
    data: { donations },
    message: 'Donation history retrieved',
  });
});

const getEligibility = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: checkEligibility(req.user),
    message: 'Eligibility checked',
  });
});

export {
  donorListValidation,
  nearbyValidation,
  listDonors,
  listNearbyDonors,
  toggleAvailability,
  requestDonorContact,
  getDonationHistory,
  getEligibility,
};
