export const validation = (schema) => {
  return (req, res, next) => {
    const errors = [];

    for (const key of Object.keys(schema)) {
      // في Express 5 الـ req.query للقراءة بس، فبنفحصه من غير ما نعدّل عليه
      const data = key === "body" ? { ...(req.body || {}) } : req[key];

      const { error } = schema[key].validate(data, { abortEarly: false });
      if (error) {
        errors.push(...error.details.map((d) => ({ key, message: d.message })));
      }
    }

    if (errors.length) {
      const err = new Error("validation error", { cause: 400 });
      err.details = errors;
      throw err;
    }

    next();
  };
};