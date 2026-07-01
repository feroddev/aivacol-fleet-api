import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

type ErrorResponse = {
  statusCode: number;
  message: string | string[];
  error: string;
  timestamp: string;
  path: string;
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : undefined;

    const payload = this.buildPayload(status, exceptionResponse);

    response.status(status).json({
      ...payload,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  private buildPayload(
    statusCode: number,
    exceptionResponse: string | object | undefined,
  ): Omit<ErrorResponse, 'timestamp' | 'path'> {
    if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      const response = exceptionResponse as {
        message?: string | string[];
        error?: string;
      };

      return {
        statusCode,
        message: response.message ?? 'Unexpected error',
        error: response.error ?? this.defaultError(statusCode),
      };
    }

    return {
      statusCode,
      message: exceptionResponse ?? 'Unexpected error',
      error: this.defaultError(statusCode),
    };
  }

  private defaultError(statusCode: number): string {
    return statusCode === 500 ? 'Internal Server Error' : 'Error';
  }
}
