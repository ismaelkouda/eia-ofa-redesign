import { Injectable } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class HttpHeadersService {
  
  /**
   * Crée des headers pour éviter les toasts en double
   */
  static skipToast(): HttpHeaders {
    return new HttpHeaders({
      'X-Skip-Toast': 'true'
    });
  }

  /**
   * Crée des headers pour les requêtes de modals
   */
  static modalRequest(): HttpHeaders {
    return new HttpHeaders({
      'X-Skip-Toast': 'true',
      'X-Request-Source': 'modal'
    });
  }

  /**
   * Crée des headers pour les requêtes de composants
   */
  static componentRequest(context: string): HttpHeaders {
    return new HttpHeaders({
      'X-Skip-Toast': 'true',
      'X-Request-Source': 'component',
      'X-Request-Context': context
    });
  }
}
