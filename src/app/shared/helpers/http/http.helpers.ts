import { HttpErrorResponse } from '@angular/common/http';
import { Constants } from '../../../core/constants/constants';

export function isNotFound(error: unknown): boolean {
  return error instanceof HttpErrorResponse && error.status === Constants.HTTP_NOT_FOUND_STATUS;
}
