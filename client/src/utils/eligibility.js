const DAY_IN_MS = 24 * 60 * 60 * 1000;

const checkEligibility = ({ dob, weight, lastDonationDate, healthAnswers }) => {
  const reasons = [];
  let nextEligibleDate = null;
  let overMaximumAge = false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!dob) {
    reasons.push('Date of birth is required to confirm your age.');
  } else {
    const birthDate = new Date(`${dob}T00:00:00`);
    if (Number.isNaN(birthDate.getTime()) || birthDate > today) {
      reasons.push('Enter a valid date of birth that is not in the future.');
    } else {
      let age = today.getFullYear() - birthDate.getFullYear();
      const birthdayHasPassed =
        today.getMonth() > birthDate.getMonth() ||
        (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());
      if (!birthdayHasPassed) age -= 1;

      if (age < 18) {
        reasons.push('You must be at least 18 years old to donate.');
        const eighteenthBirthday = new Date(birthDate);
        eighteenthBirthday.setFullYear(eighteenthBirthday.getFullYear() + 18);
        nextEligibleDate = eighteenthBirthday;
      } else if (age > 65) {
        reasons.push('You must be 65 years old or younger to donate.');
        overMaximumAge = true;
      }
    }
  }

  if (weight === '' || weight === undefined || weight === null) {
    reasons.push('Weight is required to confirm eligibility.');
  } else if (!Number.isFinite(Number(weight)) || Number(weight) < 50) {
    reasons.push('You must weigh at least 50 kg to donate.');
  }

  if (lastDonationDate) {
    const donationDate = new Date(`${lastDonationDate}T00:00:00`);
    if (Number.isNaN(donationDate.getTime()) || donationDate > today) {
      reasons.push('Enter a valid last donation date that is not in the future.');
    } else {
      const eligibleDate = new Date(donationDate.getTime() + 90 * DAY_IN_MS);
      if (eligibleDate > today) {
        reasons.push('At least 90 days must pass between whole-blood donations.');
        if (!nextEligibleDate || eligibleDate > nextEligibleDate) {
          nextEligibleDate = eligibleDate;
        }
      }
    }
  }

  const healthReasons = {
    feelingWell: 'You should feel well on the day you donate.',
    recentTattoo: 'A recent tattoo or piercing may require a waiting period.',
    recentTravel: 'Recent travel may affect eligibility depending on the destination.',
    antibiotics: 'Antibiotic use may affect eligibility; check with your blood bank.',
  };
  Object.entries(healthReasons).forEach(([answer, reason]) => {
    if (healthAnswers[answer] === false || (answer !== 'feelingWell' && healthAnswers[answer] === true)) {
      reasons.push(reason);
    }
  });

  if (overMaximumAge) nextEligibleDate = null;

  return {
    eligible: reasons.length === 0,
    reasons,
    nextEligibleDate,
  };
};

export default checkEligibility;
