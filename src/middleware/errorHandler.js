module.exports = (err, req, res, next) => {

  console.error(err);

  res.status(err.status || 500).json({
    status: err.status || 500,
    code: err.code || "INTERNAL_SERVER_ERROR",
    message: err.message || "Something went wrong"
  });
};