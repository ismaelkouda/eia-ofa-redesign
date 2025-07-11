import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

interface CacheEntry {
  data: any;
  timestamp: number;
  type: string;
}

@Injectable({
  providedIn: 'root'
})
export class ComponentCacheService {
  private cache = new Map<string, CacheEntry>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  // Observables pour notifier les changements
  private dataSubject = new BehaviorSubject<any>(null);
  public data$ = this.dataSubject.asObservable();

  setData(key: string, data: any, type: string): void {
    const entry: CacheEntry = {
      data,
      timestamp: Date.now(),
      type
    };
    this.cache.set(key, entry);
    this.dataSubject.next({ key, data, type });
  }

  getData(key: string): any | null {
    const entry = this.cache.get(key);
    if (!entry) {
      return null;
    }

    // Vérifier si le cache a expiré
    if (Date.now() - entry.timestamp > this.CACHE_DURATION) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  hasValidData(key: string): boolean {
    return this.getData(key) !== null;
  }

  clearCache(): void {
    this.cache.clear();
  }

  clearCacheByType(type: string): void {
    for (const [key, entry] of this.cache.entries()) {
      if (entry.type === type) {
        this.cache.delete(key);
      }
    }
  }

  getCacheKey(type: string, page: number = 1): string {
    return `${type}_${page}`;
  }
} 