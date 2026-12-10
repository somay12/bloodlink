import { validationResult } from 'express-validator';

const validate = (req, res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return res.status(400).json({
      success: false,
      data: null,
      message: 'Validation failed',
      errors: result.array().map(({ type, location, path, msg }) => ({
        type,
        location,
        path,
        msg,
      })),
    });
  }

  return next();
};

export default validate;
