import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'Ha ocurrido un error inesperado';

      if (error.status === 409) {
        errorMessage = 'El registro ha sido modificado por otro usuario. Por favor recargue para ver los cambios recientes.';
        alert(errorMessage);
      } else if (error.status === 400) {
        if (error.error?.errors) {
          errorMessage = error.error.errors.join('\n');
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        }
        alert('Error de validación:\n' + errorMessage);
      } else if (error.status === 404) {
        errorMessage = 'El recurso solicitado no fue encontrado';
        alert(errorMessage);
      } else if (error.status === 0) {
        errorMessage = 'No se puede conectar con el servidor. Verifica tu conexión a internet.';
        alert(errorMessage);
      } else if (error.status >= 500) {
        errorMessage = 'Error del servidor. Por favor intenta más tarde.';
        alert(errorMessage);
      }

      console.error('HTTP Error:', error);
      return throwError(() => new Error(errorMessage));
    })
  );
};
