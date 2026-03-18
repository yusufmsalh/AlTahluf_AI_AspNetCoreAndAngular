import { Injectable } from '@angular/core';
import {
  HttpRequest, HttpHandler, HttpEvent,
  HttpInterceptor, HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
  constructor(private snackBar: MatSnackBar) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        let message = 'An unexpected error occurred.';

        if (error.error?.message) {
          message = error.error.message;
        } else {
          switch (error.status) {
            case 0:    message = 'Cannot connect to the server. Please check your network.'; break;
            case 400:  message = 'Invalid request. Please check your inputs.'; break;
            case 404:  message = 'The requested resource was not found.'; break;
            case 409:  message = 'A conflict occurred. The record may already exist.'; break;
            case 500:  message = 'A server error occurred. Please try again later.'; break;
          }
        }

        this.snackBar.open(message, 'Dismiss', {
          duration: 5000,
          panelClass: ['snack-error'],
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });

        return throwError(() => error);
      })
    );
  }
}
