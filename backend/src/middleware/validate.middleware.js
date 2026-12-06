/**
 * Validate request body, params, and query against Zod schemas.
 * Attaches parsed values to req.validated.
 */
export function validate(schemas = {}) {
  return (req, res, next) => {
    const errors = [];
    req.validated = {};

    for (const key of ['params', 'query', 'body']) {
      if (!schemas[key]) continue;

      const result = schemas[key].safeParse(req[key]);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            location: key,
            path: issue.path.join('.'),
            message: issue.message,
          });
        }
      } else {
        req.validated[key] = result.data;
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed.',
        errors,
      });
    }

    return next();
  };
}
