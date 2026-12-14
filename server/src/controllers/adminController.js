import { param, query } from 'express-validator';
import BloodRequest from '../models/BloodRequest.js';
import Donation from '../models/Donation.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';

const userListValidation = [
  query('role').optional().isIn(['donor', 'requester', 'admin']).withMessage('Role is invalid'),
  query('q').optional().isString().withMessage('Search query must be a string'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').bail().toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Limit must be a positive integer')
    .bail()
    .toInt(),
];

const requestListValidation = [
  query('status')
    .optional()
    .isIn(['open', 'fulfilled', 'closed'])
    .withMessage('Status is invalid'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').bail().toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Limit must be a positive integer')
    .bail()
    .toInt(),
];

const userIdValidation = [param('id').isMongoId().withMessage('User id is invalid')];
const setRequestClosedValidation = [
  param('id').isMongoId().withMessage('Request id is invalid'),
];

const toAdminPublicUser = (user) => {
  const result = user.toJSON();
  delete result.email;
  delete result.phone;
  delete result.passwordHash;
  return result;
};

const listUsers = asyncHandler(async (req, res) => {
  const { role, q } = req.query;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const filter = {};

  if (role) filter.role = role;
  if (q?.trim()) {
    const search = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ name: search }, { email: search }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { users: users.map(toAdminPublicUser), total, page, pages: Math.ceil(total / limit) },
    message: 'Users retrieved',
  });
});

const toggleUserVerification = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  user.isVerified = !user.isVerified;
  await user.save();

  res.json({
    success: true,
    data: { user: toAdminPublicUser(user) },
    message: `User ${user.isVerified ? 'verified' : 'unverified'}`,
  });
});

const toggleUserBlock = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    const error = new Error('An admin cannot block their own account');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  if (user.role === 'admin') {
    const error = new Error('An admin cannot block another admin');
    error.statusCode = 403;
    throw error;
  }

  user.isBlocked = !user.isBlocked;
  await user.save();

  res.json({
    success: true,
    data: { user: toAdminPublicUser(user) },
    message: `User ${user.isBlocked ? 'blocked' : 'unblocked'}`,
  });
});

const listAllRequests = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const filter = req.query.status ? { status: req.query.status } : {};
  const [requests, total] = await Promise.all([
    BloodRequest.find(filter)
      .populate('requester', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    BloodRequest.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { requests, total, page, pages: Math.ceil(total / limit) },
    message: 'All blood requests retrieved',
  });
});

const closeRequest = asyncHandler(async (req, res) => {
  const request = await BloodRequest.findByIdAndUpdate(
    req.params.id,
    { $set: { status: 'closed' } },
    { returnDocument: 'after', runValidators: true }
  );
  if (!request) {
    const error = new Error('Blood request not found');
    error.statusCode = 404;
    throw error;
  }

  res.json({
    success: true,
    data: { request },
    message: 'Blood request closed',
  });
});

const getAnalytics = asyncHandler(async (req, res) => {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));
  const [requestsByBloodGroup, monthlyDonations, usersByRole, requestsByStatus, topCities] =
    await Promise.all([
      BloodRequest.aggregate([
        { $group: { _id: '$bloodGroup', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, bloodGroup: '$_id', count: 1 } },
      ]),
      Donation.aggregate([
        { $match: { status: 'completed', date: { $gte: start, $lte: now } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$date', timezone: 'UTC' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, role: '$_id', count: 1 } },
      ]),
      BloodRequest.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, status: '$_id', count: 1 } },
      ]),
      User.aggregate([
        { $match: { role: 'donor', city: { $type: 'string', $ne: '' } } },
        { $group: { _id: '$city', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 5 },
        { $project: { _id: 0, city: '$_id', count: 1 } },
      ]),
    ]);

  const donationsByMonth = new Map(monthlyDonations.map(({ _id, count }) => [_id, count]));
  const donationsPerMonth = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1));
    const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    return { month, count: donationsByMonth.get(month) || 0 };
  });

  res.json({
    success: true,
    data: {
      requestsByBloodGroup,
      donationsPerMonth,
      usersByRole,
      requestsByStatus,
      topCities,
    },
    message: 'Admin analytics retrieved',
  });
});

export {
  userListValidation,
  requestListValidation,
  userIdValidation,
  setRequestClosedValidation,
  listUsers,
  toggleUserVerification,
  toggleUserBlock,
  listAllRequests,
  closeRequest,
  getAnalytics,
};
