export class SoroProtocolError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'SoroProtocolError';
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static rpc(msg: string, cause?: unknown) {
    return new SoroProtocolError(msg, 'RPC_ERROR', cause);
  }

  static contract(msg: string, cause?: unknown) {
    return new SoroProtocolError(msg, 'CONTRACT_ERROR', cause);
  }

  static validation(field: string, msg: string) {
    return new SoroProtocolError(`Validation failed for '${field}': ${msg}`, 'VALIDATION_ERROR');
  }

  static notFound(entity: string, id: string | bigint) {
    return new SoroProtocolError(`${entity} not found: ${id}`, 'NOT_FOUND');
  }
}
