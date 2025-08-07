export const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);
  
    // Default error response
    let error = {
      success: false,
      message: 'Internal Server Error'
    };
  
    // Mongoose validation error
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      error.message = messages.join(', ');
      return res.status(400).json(error);
    }
  
    // Mongoose duplicate key error
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      error.message = `${field} already exists`;
      return res.status(400).json(error);
    }
  
    // JWT errors
    if (err.name === 'JsonWebTokenError') {
      error.message = 'Invalid token';
      return res.status(401).json(error);
    }
  
    if (err.name === 'TokenExpiredError') {
      error.message = 'Token expired';
      return res.status(401).json(error);
    }
  
    // Custom application errors
    if (err.statusCode) {
      error.message = err.message;
      return res.status(err.statusCode).json(error);
    }
  
    res.status(500).json(error);
  };