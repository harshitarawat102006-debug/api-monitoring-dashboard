const errorHandler = (err, req, res, next) => {
  console.error("ERROR DETAILS:");
  console.error("Message:", err.message);
  console.error("Full error:", JSON.stringify(err, null, 2));
  if (err.stack) console.error("Stack:", err.stack);

  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    message: err.message || "Server Error",
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};

module.exports = errorHandler;
