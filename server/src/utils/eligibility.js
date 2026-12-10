const DAY_IN_MS = 24 * 60 * 60 * 1000;
const DONATION_WAIT_DAYS = 90;

const checkEligibility = ({ dob, weight, lastDonationDate } = {}) => {
  const reasons = [];
  const now = new Date();
  let nextEligibleDate = null;
  let overMaximumAge = false;

  if (dob === undefined || dob === null || dob === '') {
    reasons.push('Date of birth is required.');
  } else {
    const birthDate = new Date(dob);

    if (Number.isNaN(birthDate.getTime()) || birthDate > now) {
      reasons.push('Date of birth must be a valid date in the past.');
    } else {
      const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const normalizedBirthDate = new Date(
        birthDate.getFullYear(),
        birthDate.getMonth(),
        birthDate.getDate()
      );
      let age = currentDate.getFullYear() - normalizedBirthDate.getFullYear();
      const birthdayHasPassed =
        currentDate.getMonth() > normalizedBirthDate.getMonth() ||
        (currentDate.getMonth() === normalizedBirthDate.getMonth() &&
          currentDate.getDate() >= normalizedBirthDate.getDate());

      if (!birthdayHasPassed) age -= 1;

      if (age < 18) {
        reasons.push('You must be at least 18 years old to donate.');
        const eighteenthBirthday = new Date(normalizedBirthDate);
        eighteenthBirthday.setFullYear(eighteenthBirthday.getFullYear() + 18);
        nextEligibleDate = eighteenthBirthday;
      } else if (age > 65) {
        reasons.push('You must be 65 years old or younger to donate.');
        overMaximumAge = true;
      }
    }
  }

  if (weight === undefined || weight === null || weight === '') {
    reasons.push('Weight is required to determine eligibility.');
  } else if (!Number.isFinite(Number(weight)) || Number(weight) < 50) {
    reasons.push('Weight must be at least 50 kg to donate.');
  }

  if (lastDonationDate !== undefined && lastDonationDate !== null && lastDonationDate !== '') {
    const previousDonation = new Date(lastDonationDate);

    if (Number.isNaN(previousDonation.getTime())) {
      reasons.push('Last donation date is invalid.');
    } else {
      const eligibleAfter = new Date(
        previousDonation.getTime() + DONATION_WAIT_DAYS * DAY_IN_MS
      );

      if (eligibleAfter > now) {
        reasons.push('At least 90 days must pass between donations.');
        if (!nextEligibleDate || eligibleAfter > nextEligibleDate) {
          nextEligibleDate = eligibleAfter;
        }
      }
    }
  }

  if (overMaximumAge) nextEligibleDate = null;

  return {
    eligible: reasons.length === 0,
    reasons,
    nextEligibleDate,
  };
};

export { checkEligibility };
