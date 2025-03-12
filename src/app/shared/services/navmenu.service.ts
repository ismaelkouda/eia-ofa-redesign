

import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MENUITEMS } from './menu-config';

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
  public menuItems = MENUITEMS;
  
  constructor() {}

  // Utiliser les éléments de menu importés
  item = new BehaviorSubject<Menu[]>(MENUITEMS);
}
