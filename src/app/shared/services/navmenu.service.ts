

import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MENUITEMS } from './menu-config';
import { StorageService } from '@core/services/storage.service';

export interface Menu {
  headTitle1?: string;
  level?: number;
  path?: string;
  title?: string;
  icon?: string;
  type?: string;
  active?: boolean;
  id?: number;
  bookmark?: boolean;
  children?: Menu[];
  horizontalList?: boolean;
  items?: Menu[];
}

@Injectable({
  providedIn: 'root'
})
export class NavmenuService {
  public isDisplay!: boolean;
  public language: boolean = false;
  public isShow: boolean = false;
  public closeSidebar: boolean = false;
  public menuItems: Menu[] = [];

  private itemSubject = new BehaviorSubject<Menu[]>([]);
  public item = this.itemSubject.asObservable(); 

  constructor(private storageService: StorageService) {
    this.loadMenuItems();
  }
  
  loadMenuItems() {
    this.storageService.getData('user').then((val) => {
      if (val?.user?.permissions) {
        this.menuItems = val.user.permissions;
        this.itemSubject.next(this.menuItems);
      }
    });
  }

  updateMenuItems(newItems: Menu[]) {
    this.menuItems = newItems;
    this.itemSubject.next(this.menuItems);
  }
}
