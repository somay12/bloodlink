import 'dotenv/config';
import mongoose from 'mongoose';
import BloodRequest from './models/BloodRequest.js';
import Camp from './models/Camp.js';
import Donation from './models/Donation.js';
import User from './models/User.js';
import connectDB from './config/db.js';

const seedPassword = 'BloodLinkSeed2026!';
const dayInMs = 24 * 60 * 60 * 1000;
const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const cityData = [
  { city: 'Jaipur', state: 'Rajasthan', coordinates: [75.7873, 26.9124] },
  { city: 'Delhi', state: 'Delhi', coordinates: [77.209, 28.6139] },
  { city: 'Mumbai', state: 'Maharashtra', coordinates: [72.8777, 19.076] },
  { city: 'Bangalore', state: 'Karnataka', coordinates: [77.5946, 12.9716] },
];

const createSeedData = async () => {
  const now = new Date();
  const admin = {
    name: 'BloodLink Admin',
    email: 'admin@bloodlink.com',
    passwordHash: seedPassword,
    role: 'admin',
    isVerified: true,
    isAvailable: false,
  };
  const donors = Array.from({ length: 30 }, (_, index) => {
    const city = cityData[index % cityData.length];
    const coordinates = [
      city.coordinates[0] + (index % 5) * 0.002,
      city.coordinates[1] + (index % 7) * 0.002,
    ];

    return {
      name: `BloodLink Donor ${String(index + 1).padStart(2, '0')}`,
      email: `donor${String(index + 1).padStart(2, '0')}@bloodlink.com`,
      passwordHash: seedPassword,
      role: 'donor',
      phone: `+91987654${String(1000 + index).slice(-4)}`,
      bloodGroup: bloodGroups[index % bloodGroups.length],
      city: city.city,
      state: city.state,
      location: { type: 'Point', coordinates },
      dob: new Date(now.getFullYear() - 20 - (index % 30), now.getMonth(), now.getDate()),
      weight: 52 + (index % 45),
      isAvailable: index % 5 !== 0,
      isVerified: index < 28,
      ...(index % 3 !== 0 && {
        lastDonationDate: new Date(now.getTime() - (95 + (index % 120)) * dayInMs),
      }),
    };
  });
  const requesters = Array.from({ length: 3 }, (_, index) => ({
    name: `BloodLink Requester ${index + 1}`,
    email: `requester${index + 1}@bloodlink.com`,
    passwordHash: seedPassword,
    role: 'requester',
    phone: `+91981234${String(1000 + index).slice(-4)}`,
    city: cityData[index].city,
    state: cityData[index].state,
  }));
  const users = await User.create([admin, ...donors, ...requesters]);
  const seededDonors = users.slice(1, 31);
  const seededRequesters = users.slice(31);

  const requests = Array.from({ length: 10 }, (_, index) => {
    const city = cityData[index % cityData.length];

    return {
      requester: seededRequesters[index % seededRequesters.length]._id,
      patientName: `Patient ${index + 1}`,
      bloodGroup: bloodGroups[(index + 2) % bloodGroups.length],
      units: (index % 3) + 1,
      urgency: ['critical', 'urgent', 'normal'][index % 3],
      hospital: `${city.city} General Hospital`,
      city: city.city,
      location: { type: 'Point', coordinates: city.coordinates },
      neededBy: new Date(now.getTime() + (2 + index) * dayInMs),
      status: index === 9 ? 'fulfilled' : 'open',
      ...(index < 6 && {
        responses: [
          {
            donor: seededDonors[index]._id,
            message: 'I may be available to help.',
            status: ['pending', 'accepted', 'declined'][index % 3],
            date: new Date(now.getTime() - (index + 1) * dayInMs),
          },
          {
            donor: seededDonors[index + 6]._id,
            message: 'Please let me know if I can donate.',
            status: ['accepted', 'declined', 'pending'][index % 3],
            date: new Date(now.getTime() - (index + 2) * dayInMs),
          },
        ],
      }),
    };
  });
  const seededRequests = await BloodRequest.create(requests);

  const camps = Array.from({ length: 5 }, (_, index) => {
    const city = cityData[index % cityData.length];

    return {
      title: `${city.city} Community Blood Drive ${index + 1}`,
      organizer: 'BloodLink Foundation',
      venue: `${city.city} Community Center`,
      city: city.city,
      date: new Date(now.getTime() + (7 + index * 7) * dayInMs),
      timeSlot: '09:00-14:00',
      registeredDonors: seededDonors
        .slice(index * 2, index * 2 + 2)
        .map((donor) => donor._id),
    };
  });
  await Camp.create(camps);

  const completedDonations = Array.from({ length: 9 }, (_, index) => {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (index % 6), index + 1, 12)
    );
    return {
      donor: seededDonors[index]._id,
      request: seededRequests[index]._id,
      date,
      units: 1,
      status: 'completed',
    };
  });
  await Donation.create(completedDonations);
  await User.bulkWrite(
    completedDonations.map(({ donor, date }) => ({
      updateOne: {
        filter: { _id: donor },
        update: { $set: { lastDonationDate: date } },
      },
    }))
  );
};

const runSeed = async () => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed in production.');
  }

  await connectDB();
  try {
    const collectionCounts = await Promise.all([
      User.countDocuments(),
      BloodRequest.countDocuments(),
      Donation.countDocuments(),
      Camp.countDocuments(),
    ]);

    if (collectionCounts.some((count) => count > 0)) {
      throw new Error('Seed requires an empty database; existing data was not modified.');
    }

    await createSeedData();
    console.log(`Seed complete. All seeded users share this password: ${seedPassword}`);
  } finally {
    await mongoose.disconnect();
  }
};

runSeed().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
});
