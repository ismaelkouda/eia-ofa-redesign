import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TableRefreshService {
  private refreshSubject = new Subject<void>();
  
  // Observable pour écouter les demandes de rafraîchissement
  refresh$ = this.refreshSubject.asObservable();
  
  // Méthode pour déclencher un rafraîchissement
  triggerRefresh(): void {
    this.refreshSubject.next();
  }
}
