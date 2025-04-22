const {
  ValidationError: ApolloValidationError,
  ApolloError,
} = require("apollo-server-koa");

class ValidationError extends ApolloValidationError {
  constructor(message, validationContext) {
    super(message);
    this.validationContext = validationContext;
  }

  static build(message, validationContext) {
    return new ValidationError(message, validationContext);
  }
}

class AppError extends ApolloError {
  constructor(message, originalError) {
    super(message);
    this.originalError = originalError;

    Object.defineProperty(this, "name", { value: "AppError" });
  }

  static build(message, reason) {
    return new AppError(message, reason);
  }
}

class PermissionError extends ApolloError {
  constructor(message, originalError) {
    super(message, 'PERMISSION_ERROR')
    this.originalError = originalError

    Object.defineProperty(this, 'name', { value: 'PermissionError' })
  }

  static build(message, reason) {
    return new PermissionError(message, reason)
  }
}

module.exports = { ValidationError, AppError, PermissionError };
