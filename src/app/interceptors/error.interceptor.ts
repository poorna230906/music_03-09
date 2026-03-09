import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';

// HTTP Interceptor 2: Centralized error handling with MatSnackBar feedback
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred';

      if (error.status === 0) {
        message = 'Network error — please check your connection';
      } else if (error.status === 404) {
        message = 'Resource not found (404)';
      } else if (error.status === 500) {
        message = 'Server error — please try again later';
      } else if (error.error?.message) {
        message = error.error.message;
      }

      snackBar.open(`⚠ ${message}`, 'Dismiss', {
        duration: 4000,
        panelClass: ['error-snackbar'],
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });

      return throwError(() => error);
    })
  );
};
