import mongoose from 'mongoose';
import { body, param, query } from 'express-validator';
import BloodRequest from '../models/BloodRequest.js';
import Donation from '../models/Donation.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const urgencies = ['normal', 'urgent', 'critical'];
const statuses = ['open', 'fulfilled', 'closed'];
const editableFields = [
  'patientName',
  'bloodGroup',
  'units',
  'urgency',
  'hospital',
  'city',
  'location',
  'neededBy',
  'status',
];

const createValidation = [
  body('bloodGroup').isIn(bloodGroups).withMessage('Blood group is invalid'),
  body('units')
    .isInt({ min: 1 })
    .withMessage('Units must be a positive integer')
    .bail()
    .toInt(),
  body('urgency').isIn(urgencies).withMessage('Urgency is invalid'),
  body('hospital').isString().withMessage('Hospital is required').bail().trim().notEmpty(),
  body('city').isString().withMessage('City is required').bail().trim().notEmpty(),
  body('neededBy')
    .isISO8601()
    .withMessage('Needed by must be a valid date')
    .bail()
    .toDate()
    .custom((date) => {
      if (date <= new Date()) throw new Error('Needed by must be in the future');
      return true;
    }),
];

const listValidation = [
  query('bloodGroup').optional().isIn(bloodGroups).withMessage('Blood group is invalid'),
  query('city').optional().isString().withMessage('City must be a string'),
  query('urgency').optional().isIn(urgencies).withMessage('Urgency is invalid'),
  query('status').optional().isIn(statuses).withMessage('Status is invalid'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').bail().toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Limit must be a positive integer')
    .bail()
    .toInt(),
];

const respondValidation = [
  body('message').optional().isString().withMessage('Message must be a string').bail().trim(),
];
const responseStatusValidation = [
  param('id').isMongoId().withMessage('Request id is invalid'),
  param('donorId').isMongoId().withMessage('Donor id is invalid'),
  body('status').isIn(['accepted', 'declined']).withMessage('Status must be accepted or declined'),
];
const fulfillValidation = [
  param('id').isMongoId().withMessage('Request id is invalid'),
  body('donorIds')
    .isArray()
    .withMessage('Donor ids must be an array'),
  body('donorIds.*').isMongoId().withMessage('Every donor id must be valid'),
];
const requestIdValidation = [param('id').isMongoId().withMessage('Request id is invalid')];

const getRequestForOwner = async (id, user) => {
  const request = await BloodRequest.findById(id);
  if (!request) {
    const error = new Error('Blood request not found');
    error.statusCode = 404;
    throw error;
  }

  if (request.requester.toString() !== user._id.toString() && user.role !== 'admin') {
    const error = new Error('You are not allowed to manage responses for this request');
    error.statusCode = 403;
    throw error;
  }

  return request;
};

const createRequest = asyncHandler(async (req, res) => {
  const { patientName, bloodGroup, units, urgency, hospital, city, location, neededBy } = req.body;
  const request = await BloodRequest.create({
    requester: req.user._id,
    patientName,
    bloodGroup,
    units,
    urgency,
    hospital,
    city,
    location,
    neededBy,
  });

  res.status(201).json({
    success: true,
    data: { request },
    message: 'Blood request created',
  });
});

const listRequests = asyncHandler(async (req, res) => {
  const now = new Date();
  await BloodRequest.updateMany(
    { status: 'open', neededBy: { $lt: now } },
    { $set: { status: 'closed' } }
  );

  const { bloodGroup, city, urgency, status } = req.query;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const filter = {};

  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (city) filter.city = new RegExp(escapeRegex(city.trim()), 'i');
  if (urgency) filter.urgency = urgency;
  if (status) filter.status = status;

  const [result] = await BloodRequest.aggregate([
    { $match: filter },
    {
      $addFields: {
        urgencyPriority: {
          $switch: {
            branches: [
              { case: { $eq: ['$urgency', 'critical'] }, then: 0 },
              { case: { $eq: ['$urgency', 'urgent'] }, then: 1 },
              { case: { $eq: ['$urgency', 'normal'] }, then: 2 },
            ],
            default: 3,
          },
        },
      },
    },
    { $sort: { urgencyPriority: 1, createdAt: -1 } },
    {
      $facet: {
        requests: [
          { $skip: (page - 1) * limit },
          { $limit: limit },
          { $project: { urgencyPriority: 0 } },
        ],
        metadata: [{ $count: 'total' }],
      },
    },
  ]);

  const requests = result?.requests || [];
  const total = result?.metadata[0]?.total || 0;

  res.json({
    success: true,
    data: {
      requests,
      total,
      page,
      pages: Math.ceil(total / limit),
    },
    message: 'Blood requests retrieved',
  });
});

const getMyRequests = asyncHandler(async (req, res) => {
  const requests = await BloodRequest.find({ requester: req.user._id }).sort({
    createdAt: -1,
  });

  res.json({
    success: true,
    data: { requests },
    message: 'Your blood requests retrieved',
  });
});

const getRequestById = asyncHandler(async (req, res) => {
  const request = await BloodRequest.findById(req.params.id)
    .populate('requester', 'name')
    .populate('responses.donor', 'name bloodGroup city');

  if (!request) {
    const error = new Error('Blood request not found');
    error.statusCode = 404;
    throw error;
  }

  res.json({
    success: true,
    data: { request },
    message: 'Blood request retrieved',
  });
});

const updateRequest = asyncHandler(async (req, res) => {
  const request = await BloodRequest.findById(req.params.id);

  if (!request) {
    const error = new Error('Blood request not found');
    error.statusCode = 404;
    throw error;
  }

  const isOwner = request.requester.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    const error = new Error('You are not allowed to update this blood request');
    error.statusCode = 403;
    throw error;
  }

  const updates = req.body || {};
  let hasUpdates = false;
  for (const field of editableFields) {
    if (Object.prototype.hasOwnProperty.call(updates, field)) {
      request.set(field, updates[field]);
      hasUpdates = true;
    }
  }

  if (!hasUpdates) {
    const error = new Error('No supported fields were provided for update');
    error.statusCode = 400;
    throw error;
  }

  await request.save();

  res.json({
    success: true,
    data: { request },
    message: 'Blood request updated',
  });
});

const respondToRequest = asyncHandler(async (req, res) => {
  const message = (req.body || {}).message;
  const request = await BloodRequest.findOneAndUpdate(
    {
      _id: req.params.id,
      'responses.donor': { $ne: req.user._id },
    },
    {
      $push: {
        responses: {
          donor: req.user._id,
          ...(message ? { message } : {}),
        },
      },
    },
    { new: true, runValidators: true }
  );

  if (!request) {
    const existingRequest = await BloodRequest.exists({ _id: req.params.id });
    if (existingRequest) {
      const error = new Error('You have already responded to this request');
      error.statusCode = 409;
      throw error;
    }

    const error = new Error('Blood request not found');
    error.statusCode = 404;
    throw error;
  }

  res.status(201).json({
    success: true,
    data: { request },
    message: 'Response added to blood request',
  });
});

const listRespondedRequests = asyncHandler(async (req, res) => {
  const requests = await BloodRequest.find({ 'responses.donor': req.user._id }).sort({
    createdAt: -1,
  });
  const ownResponses = requests.map((request) => {
    const result = request.toObject();
    const response = request.responses.find(
      (item) => item.donor.toString() === req.user._id.toString()
    );
    delete result.responses;
    return {
      ...result,
      donorResponse: response
        ? {
            status: response.status,
            message: response.message,
            date: response.date,
          }
        : null,
    };
  });

  res.json({
    success: true,
    data: { requests: ownResponses },
    message: 'Requests you responded to retrieved',
  });
});

const listRequestResponses = asyncHandler(async (req, res) => {
  const request = await getRequestForOwner(req.params.id, req.user);
  await request.populate('responses.donor', 'name bloodGroup city phone');

  const responses = request.responses.map((response) => {
    const donor = response.donor;
    return {
      donor: donor
        ? {
            _id: donor._id,
            name: donor.name,
            bloodGroup: donor.bloodGroup,
            city: donor.city,
            ...(response.status === 'accepted' ? { phone: donor.phone } : {}),
          }
        : null,
      message: response.message,
      date: response.date,
      status: response.status,
    };
  });

  res.json({
    success: true,
    data: { responses },
    message: 'Request responses retrieved',
  });
});

const updateRequestResponse = asyncHandler(async (req, res) => {
  const request = await getRequestForOwner(req.params.id, req.user);
  const response = await BloodRequest.findOneAndUpdate(
    { _id: request._id, 'responses.donor': req.params.donorId },
    { $set: { 'responses.$.status': req.body.status } },
    { new: true, runValidators: true }
  );

  if (!response) {
    const error = new Error('Response from this donor not found');
    error.statusCode = 404;
    throw error;
  }

  res.json({
    success: true,
    data: {
      response: response.responses.find(
        (item) => item.donor.toString() === req.params.donorId
      ),
    },
    message: 'Request response updated',
  });
});

const fulfillRequest = asyncHandler(async (req, res) => {
  const donorIds = [...new Set(req.body.donorIds.map((id) => id.toString()))];
  if (donorIds.length !== req.body.donorIds.length) {
    const error = new Error('Donor ids must not contain duplicates');
    error.statusCode = 400;
    throw error;
  }

  const session = await mongoose.startSession();
  let fulfilledRequest;
  try {
    await session.withTransaction(async () => {
      const request = await BloodRequest.findById(req.params.id).session(session);
      if (!request) {
        const error = new Error('Blood request not found');
        error.statusCode = 404;
        throw error;
      }

      if (
        request.requester.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        const error = new Error('You are not allowed to manage this blood request');
        error.statusCode = 403;
        throw error;
      }

      if (request.status !== 'open') {
        const error = new Error('Only open requests can be fulfilled');
        error.statusCode = 409;
        throw error;
      }

      const donors = await User.find({ _id: { $in: donorIds }, role: 'donor' })
        .select('_id')
        .session(session);
      if (donors.length !== donorIds.length) {
        const error = new Error('One or more donor ids are invalid');
        error.statusCode = 400;
        throw error;
      }

      fulfilledRequest = await BloodRequest.findOneAndUpdate(
        { _id: request._id, status: 'open' },
        { $set: { status: 'fulfilled' } },
        { new: true, runValidators: true, session }
      );
      if (!fulfilledRequest) {
        const error = new Error('Only open requests can be fulfilled');
        error.statusCode = 409;
        throw error;
      }

      const now = new Date();
      if (donorIds.length) {
        await Donation.create(
          donorIds.map((donor) => ({
            donor,
            request: request._id,
            date: now,
            units: 1,
            status: 'completed',
          })),
          { session }
        );
        await User.updateMany(
          { _id: { $in: donorIds } },
          { $set: { lastDonationDate: now } },
          { session }
        );
      }
    });
  } finally {
    await session.endSession();
  }

  res.json({
    success: true,
    data: { request: fulfilledRequest, donorIds },
    message: 'Blood request fulfilled',
  });
});

export {
  createValidation,
  listValidation,
  respondValidation,
  responseStatusValidation,
  fulfillValidation,
  requestIdValidation,
  createRequest,
  listRequests,
  getMyRequests,
  getRequestById,
  updateRequest,
  respondToRequest,
  listRespondedRequests,
  listRequestResponses,
  updateRequestResponse,
  fulfillRequest,
};
