import { body, param, query } from 'express-validator';
import Camp from '../models/Camp.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';

const createValidation = [
  body('title').isString().withMessage('Title is required').bail().trim().notEmpty(),
  body('organizer').isString().withMessage('Organizer is required').bail().trim().notEmpty(),
  body('venue').isString().withMessage('Venue is required').bail().trim().notEmpty(),
  body('city').isString().withMessage('City is required').bail().trim().notEmpty(),
  body('date').isISO8601().withMessage('Date must be valid').bail().toDate(),
  body('timeSlot').isString().withMessage('Time slot is required').bail().trim().notEmpty(),
];

const listValidation = [
  query('city').optional().isString().withMessage('City must be a string'),
];
const updateValidation = [
  param('id').isMongoId().withMessage('Camp id is invalid'),
  body('title').optional().isString().withMessage('Title must be a string').bail().trim().notEmpty(),
  body('organizer')
    .optional()
    .isString()
    .withMessage('Organizer must be a string')
    .bail()
    .trim()
    .notEmpty(),
  body('venue').optional().isString().withMessage('Venue must be a string').bail().trim().notEmpty(),
  body('city').optional().isString().withMessage('City must be a string').bail().trim().notEmpty(),
  body('date').optional().isISO8601().withMessage('Date must be valid').bail().toDate(),
  body('timeSlot')
    .optional()
    .isString()
    .withMessage('Time slot must be a string')
    .bail()
    .trim()
    .notEmpty(),
  body().custom((value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('Camp updates must be a JSON object');
    }
    if (!Object.keys(value).some((field) =>
      ['title', 'organizer', 'venue', 'city', 'date', 'timeSlot'].includes(field)
    )) {
      throw new Error('At least one camp field is required');
    }
    return true;
  }),
];
const campIdValidation = [param('id').isMongoId().withMessage('Camp id is invalid')];

const listCamps = asyncHandler(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const filter = { date: { $gte: startOfToday } };
  if (req.query.city) {
    filter.city = new RegExp(escapeRegex(req.query.city.trim()), 'i');
  }

  const camps = await Camp.find(filter).sort({ date: 1 });

  res.json({
    success: true,
    data: { camps },
    message: 'Upcoming camps retrieved',
  });
});

const createCamp = asyncHandler(async (req, res) => {
  const { title, organizer, venue, city, date, timeSlot } = req.body;
  const camp = await Camp.create({ title, organizer, venue, city, date, timeSlot });

  res.status(201).json({
    success: true,
    data: { camp },
    message: 'Camp created',
  });
});

const updateCamp = asyncHandler(async (req, res) => {
  const fields = ['title', 'organizer', 'venue', 'city', 'date', 'timeSlot'];
  const updates = Object.fromEntries(
    fields
      .filter((field) => Object.prototype.hasOwnProperty.call(req.body, field))
      .map((field) => [field, req.body[field]])
  );
  const camp = await Camp.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!camp) {
    const error = new Error('Camp not found');
    error.statusCode = 404;
    throw error;
  }

  res.json({
    success: true,
    data: { camp },
    message: 'Camp updated',
  });
});

const deleteCamp = asyncHandler(async (req, res) => {
  const camp = await Camp.findByIdAndDelete(req.params.id);
  if (!camp) {
    const error = new Error('Camp not found');
    error.statusCode = 404;
    throw error;
  }

  res.json({
    success: true,
    data: { camp },
    message: 'Camp deleted',
  });
});

const registerForCamp = asyncHandler(async (req, res) => {
  const camp = await Camp.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { registeredDonors: req.user._id } },
    { new: true, runValidators: true }
  );

  if (!camp) {
    const error = new Error('Camp not found');
    error.statusCode = 404;
    throw error;
  }

  res.json({
    success: true,
    data: { camp },
    message: 'Registered for camp',
  });
});

const unregisterFromCamp = asyncHandler(async (req, res) => {
  const camp = await Camp.findByIdAndUpdate(
    req.params.id,
    { $pull: { registeredDonors: req.user._id } },
    { new: true, runValidators: true }
  );

  if (!camp) {
    const error = new Error('Camp not found');
    error.statusCode = 404;
    throw error;
  }

  res.json({
    success: true,
    data: { camp },
    message: 'Unregistered from camp',
  });
});

export {
  createValidation,
  updateValidation,
  campIdValidation,
  listValidation,
  listCamps,
  createCamp,
  updateCamp,
  deleteCamp,
  registerForCamp,
  unregisterFromCamp,
};
