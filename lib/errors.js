// Error classes with an HTTP status

// 400, details = { field: message }
class ValidationError extends Error {
  constructor(details) {
    super('Some fields are not valid');
    this.name = 'ValidationError';
    this.status = 400;
    this.details = details;
  }
}

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFound';
    this.status = 404;
  }
}

// 409, business rule broken
class ConflictError extends Error {
  constructor(message, details) {
    super(message);
    this.name = 'Conflict';
    this.status = 409;
    this.details = details;
  }
}

module.exports = { ValidationError, NotFoundError, ConflictError };
