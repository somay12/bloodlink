import { body } from 'express-validator';

const profileFieldValidation = [
  body('phone').optional().isString().withMessage('Phone must be a string').bail().trim(),
  body('bloodGroup')
    .optional()
    .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
    .withMessage('Blood group is invalid'),
  body('city').optional().isString().withMessage('City must be a string').bail().trim(),
  body('state').optional().isString().withMessage('State must be a string').bail().trim(),
  body('dob')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('Date of birth must be a valid date')
    .bail()
    .toDate()
    .custom((date) => {
      if (date > new Date()) {
        throw new Error('Date of birth cannot be in the future');
      }
      return true;
    }),
  body('weight')
    .optional()
    .isFloat({ min: 30, max: 250 })
    .withMessage('Weight must be between 30 and 250')
    .bail()
    .toFloat(),
  body('location')
    .optional()
    .isObject({ strict: true })
    .withMessage('Location must be an object containing lng and lat'),
  body('location.lng')
    .if((value, { req }) => req.body.location !== undefined)
    .isFloat()
    .withMessage('Location longitude must be a number')
    .bail()
    .toFloat(),
  body('location.lat')
    .if((value, { req }) => req.body.location !== undefined)
    .isFloat()
    .withMessage('Location latitude must be a number')
    .bail()
    .toFloat(),
];

export default profileFieldValidation;
