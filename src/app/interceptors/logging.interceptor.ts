import { HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs/operators';

// HTTP Interceptor 1: Centralized request/response logging
export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const startTime = Date.now();
  console.log(`[HTTP] --> ${req.method} ${req.url}`);

  return next(req).pipe(
    tap({
      next: () => {
        const elapsed = Date.now() - startTime;
        console.log(`[HTTP] <-- ${req.method} ${req.url} (${elapsed}ms)`);
      },
      error: (err) => {
        console.error(`[HTTP] ERROR ${req.url}:`, err.message);
      }
    })
  );
};
