export type HanixBusinessApiErrorBody = {
  message?: string;
  statusCode?: number;
};

export class HanixBusinessError extends Error {
  readonly status: number;
  readonly body: HanixBusinessApiErrorBody | undefined;

  constructor(
    message: string,
    status: number,
    body?: HanixBusinessApiErrorBody,
  ) {
    super(message);
    this.name = 'HanixBusinessError';
    this.status = status;
    this.body = body;
  }
}

export class HanixBusinessConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'HanixBusinessConfigError';
  }
}

export class HanixBusinessNetworkError extends Error {
  readonly cause: unknown;

  constructor(message: string, cause: unknown) {
    super(message);
    this.name = 'HanixBusinessNetworkError';
    this.cause = cause;
  }
}
