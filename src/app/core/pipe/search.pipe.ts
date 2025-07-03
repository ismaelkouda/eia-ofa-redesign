import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'search',
  standalone: true
})
export class SearchPipe implements PipeTransform {
  transform(items: any[], searchTerm: string): any[] {
    if (!items || !searchTerm) {
      return items;
    }
    
    searchTerm = searchTerm.toLowerCase();
    
    return items.filter(item => {
      return Object.keys(item).some(key => {
        const value = item[key];
        if (value && typeof value === 'string') {
          return value.toLowerCase().includes(searchTerm);
        }
        if (value && typeof value === 'number') {
          return value.toString().includes(searchTerm);
        }
        return false;
      });
    });
  }
} 