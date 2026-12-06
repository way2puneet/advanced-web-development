// File: errors.js
// A custom error class, so the error handler can recognise duplicate e-mails.
export class ConflictError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConflictError';
  }
}
