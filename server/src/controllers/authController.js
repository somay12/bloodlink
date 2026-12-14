import User from '../models/User.js';
import BloodRequest from '../models/BloodRequest.js';
import Camp from '../models/Camp.js';
import Donation from '../models/Donation.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role = 'donor',
    phone,
    bloodGroup,
    city,
    state,
    dob,
    weight,
    location,
    consent,
  } = req.body;
  const normalizedEmail = email.toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    const error = new Error('An account with this email already exists');
    error.statusCode = 409;
    throw error;
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    passwordHash: password,
    role,
    phone,
    consentAcceptedAt: consent ? new Date() : undefined,
    consentVersion: consent ? process.env.CONSENT_VERSION || '1' : undefined,
    bloodGroup,
    city,
    state,
    dob,
    weight,
    location: location
      ? { type: 'Point', coordinates: [location.lng, location.lat] }
      : undefined,
  });

  res.status(201).json({
    success: true,
    data: {
      token: generateToken(user),
      user: user.toJSON(),
    },
    message: 'Registration successful',
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!user || !(await user.comparePassword(password))) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  if (user.isBlocked) {
    const error = new Error('This account has been blocked');
    error.statusCode = 403;
    throw error;
  }

  res.json({
    success: true,
    data: {
      token: generateToken(user),
      user: user.toJSON(),
    },
    message: 'Login successful',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: { user: req.user.toJSON() },
    message: 'Current user retrieved',
  });
});

const exportMe = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [createdRequests, participatedRequests, donations, registeredCamps] = await Promise.all([
    BloodRequest.find({ requester: userId }).select('-responses').lean(),
    BloodRequest.find({ 'responses.donor': userId })
      .select('bloodGroup units urgency hospital city neededBy status responses')
      .lean(),
    Donation.find({ donor: userId }).lean(),
    Camp.find({ registeredDonors: userId }).select('-registeredDonors').lean(),
  ]);
  const responses = participatedRequests.flatMap((request) =>
    request.responses.flatMap((response) => {
      if (response.donor?.toString() !== userId.toString()) return [];
      const requestData = { ...request };
      delete requestData.responses;
      const { donor, ...ownResponse } = response;
      return [{ request: requestData, response: ownResponse }];
    })
  );

  res.json({
    success: true,
    data: {
      user: req.user.toJSON(),
      requests: createdRequests,
      responses,
      donations,
      registeredCamps,
    },
    message: 'Your data export is ready',
  });
});

const deleteMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user || !(await user.comparePassword(req.body.currentPassword))) {
    const error = new Error('Current password is incorrect');
    error.statusCode = 401;
    throw error;
  }

  const userId = user._id;
  await BloodRequest.updateMany(
    { requester: userId },
    { $set: { requester: null, patientName: null, location: null, status: 'closed' } }
  );
  await BloodRequest.updateMany(
    { 'responses.donor': userId },
    { $pull: { responses: { donor: userId } } }
  );
  await Donation.updateMany({ donor: userId }, { $set: { donor: null } });
  await Camp.updateMany(
    { registeredDonors: userId },
    { $pull: { registeredDonors: userId } }
  );
  await user.deleteOne();

  res.json({
    success: true,
    data: null,
    message: 'Your account has been deleted',
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const updates = req.body;
  const editableFields = ['name', 'phone', 'city', 'state', 'dob', 'weight', 'isAvailable'];

  for (const field of editableFields) {
    if (Object.prototype.hasOwnProperty.call(updates, field)) {
      req.user.set(field, updates[field]);
    }
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'bloodGroup')) {
    req.user.bloodGroup = updates.bloodGroup;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'location')) {
    req.user.location = {
      type: 'Point',
      coordinates: [updates.location.lng, updates.location.lat],
    };
  }

  await req.user.save();

  res.json({
    success: true,
    data: { user: req.user.toJSON() },
    message: 'Profile updated',
  });
});

const updatePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  if (!(await user.comparePassword(req.body.currentPassword))) {
    const error = new Error('Current password is incorrect');
    error.statusCode = 401;
    throw error;
  }

  user.passwordHash = req.body.newPassword;
  await user.save();

  res.json({
    success: true,
    data: { user: user.toJSON() },
    message: 'Password updated',
  });
});

export { register, login, getMe, exportMe, deleteMe, updateProfile, updatePassword };
