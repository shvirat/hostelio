export class ApiResponse {
  static success(message, data) {
    return {
      success: true,
      message,
      data,
    };
  }

  static error(message, error) {
    return {
      success: false,
      message,
      error,
    };
  }
}
