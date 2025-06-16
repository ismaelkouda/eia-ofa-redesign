import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FeathericonComponent } from 'src/app/shared/component/feathericon/feathericon.component';
import { SvgIconComponent } from 'src/app/shared/component/svg-icon/svg-icon.component';
import { CheckboxModule } from 'primeng/checkbox';
import { FormsModule } from '@angular/forms';
import { TreeTableModule } from 'primeng/treetable';
import { ButtonModule } from 'primeng/button';
import { UserProfileService } from '../../data-access/services/user-profile.service';

interface Column {
  field: string;
  header: string;
}

@Component({
  selector: 'app-permissions',
  standalone: true,
  imports: [
    FeathericonComponent,
    SvgIconComponent,
    CommonModule,
    CheckboxModule,
    FormsModule,
    TreeTableModule,
    ButtonModule,
  ],
  templateUrl: './permissions.component.html',
  styleUrl: './permissions.component.scss',
})
export class PermissionsComponent implements OnInit, OnChanges {
  icon = 'stroke-svg';
  checked: boolean = false;
  role: string[] = [];
  items: any[] = [];
  cols!: Column[];
  @Output() getRole: EventEmitter<string[]> = new EventEmitter<string[]>();
  @Input() menu: any[];
  @Input() action: string;

  constructor(private userProfileService: UserProfileService) {}

  ngOnInit(): void {
    this.cols = [
      { field: 'title', header: 'Menu' },
      { field: 'checked', header: '' },
    ];

    if (this.action == 'add') {
      this.loadPermissionModel();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['menu'] && this.menu.length > 0) {
      this.items = this.menu;

      for (let i = 0; i < this.menu.length; i++) {
        if (!this.menu[i].children) {
          if (this.menu[i].data.checked == true) this.addItem(this.menu[i].data.value);
        } else {
          if (this.checkIfChildExists(this.role, this.menu[i])) {
            const data = this.menu[i].children
              ? this.menu[i].data.value
              : this.menu[i].parent
                ? this.menu[i].parent.data.value
                : '';
            this.addItem(data);
          }

          for (let j = 0; j < this.menu[i].children.length; j++) {
            if (this.menu[i].children[j].data.checked == true) {
              this.addItem(this.menu[i].children[j].data.value);
              this.addItem(this.menu[i].data.value);
            }
          }
        }
      }
    }

    this.getRole.emit(this.role);
  }

  loadPermissionModel() {
    this.userProfileService.loadPermissionModel().subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.items = result.data;
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  getType(value: any) {
    if (typeof value == 'boolean') return true;

    return false;
  }

  trueValue(value: any): boolean {
    if (value.parent != null) {
      for (let i = 0; i < value.parent.children.length; i++) {
        if (value.parent.children[i].data.checked !== true) {
          value.parent.data.checked = false;
          return false;
        }
      }

      value.parent.data.checked = true;
      return true;
    }

    return false;
  }

  addItem(item: any): void {
    if (!this.role.includes(item)) {
      this.role.push(item);
    }
  }

  removeItem(item: any): void {
    const index = this.role.indexOf(item);
    if (index !== -1) {
      this.role.splice(index, 1);
    }
  }

  addToTable(value: any) {
    if (value.node.children != null) {
      if (value.node.data.checked) {
        for (let i = 0; i < value.node.children.length; i++) {
          this.addItem(value.node.children[i].data.value);
        }
      } else {
        for (let i = 0; i < value.node.children.length; i++) {
          this.removeItem(value.node.children[i].data.value);
          this.removeItem(value.node.data.value);
        }
      }
    } else if (value.parent != null || (value.parent == null && !value.node.children)) {
      if (value.node.data.checked) {
        this.addItem(value.node.data.value);
      } else {
        this.removeItem(value.node.data.value);
      }
    }

    setTimeout(() => {
      if (this.checkIfChildExists(this.role, value.node)) {
        const data = value.node.children
          ? value.node.data.value
          : value.node.parent
            ? value.node.parent.data.value
            : '';
        this.addItem(data);
      } else {
        this.removeItem(
          value.node.children
            ? value.node.data.value
            : value.node.parent
              ? value.node.parent.data.value
              : '',
        );
      }

      this.getRole.emit(this.role);
    }, 100);
  }

  checkIfChildExists(t1: string[], o1: any): boolean {
    if (o1.children != undefined) {
      return o1.children.some((child: any) => child.data.checked === true);
    } else if (o1.parent != undefined) {
      return o1.parent.children.some((child: any) => child.data.checked === true);
    }

    return false;
  }

  getValue(value: any) {
    if (value.node.children !== null && value.node.children !== undefined) {
      if (value.node.data.checked) {
        for (let i = 0; i < value.node.children.length; i++) {
          value.node.children[i].data.checked = true;
        }
      } else {
        for (let i = 0; i < value.node.children.length; i++) {
          value.node.children[i].data.checked = false;
        }
      }
    }
  }

  private loadItems() {
    this.items = [
      {
        data: {
          title: 'Tableau de bord',
          value: '0-tableau-de-bord',
          checked: false,
        },
      },
      {
        data: {
          title: 'Capital humain opérateurs',
          value: '1-capital-humain-operateurs',
          checked: false,
        },
        children: [
          {
            data: {
              title: 'Agent opérateurs',
              value: '1-1-agents-operateurs',
              checked: false,
            },
          },
          {
            data: {
              title: 'Etat Effectifs CO',
              value: '1-2-etat-effectifs-co',
              checked: false,
            },
          },
          {
            data: {
              title: 'Telechargements',
              value: '1-3-telechargements',
              checked: false,
            },
          },
        ],
      },
      {
        data: {
          title: 'Structure Organisationnelle',
          value: '2-structure-organisationnelle',
          checked: false,
        },
        children: [
          {
            data: {
              title: 'Secteurs',
              value: '2-1-secteurs',
              checked: false,
            },
          },
          {
            data: {
              title: 'Lignes Hierarchiques',
              value: '2-2-lignes-hierarchiques',
              checked: false,
            },
          },
          {
            data: {
              title: 'Affectations',
              value: '2-3-affectations',
              checked: false,
            },
          },
        ],
      },
      {
        data: {
          title: 'Opérations RH-Opérateur',
          value: '3-operations-rh-operateur',
          checked: false,
        },
        children: [
          {
            data: {
              title: 'Demandes motivee',
              value: '3-1-demandes-motivees',
              checked: false,
            },
          },
          {
            data: {
              title: 'Entrees Operateurs',
              value: '3-2-entrees-operateurs',
              checked: false,
            },
          },
          {
            data: {
              title: 'Mouvements Operateurs',
              value: '3-3-mouvements-operateurs',
              checked: false,
            },
          },
          {
            data: {
              title: 'Sorties Operateurs',
              value: '3-4-sorties-operateurs',
              checked: false,
            },
          },
        ],
      },
      {
        data: {
          title: 'Traitement des besoins',
          value: '4-traitement-des-besoins',
          checked: false,
        },
        children: [
          {
            data: {
              title: 'Prise en charge',
              value: '4-1-prise-en-charge',
              checked: false,
            },
          },
          {
            data: {
              title: 'Recrutements CO',
              value: '4-2-recrutements-co',
              checked: false,
            },
          },
          {
            data: {
              title: 'Suivi des formations',
              value: '4-3-suivi-formations',
              checked: false,
            },
          },
          {
            data: {
              title: 'Centre de notifications',
              value: '4-4-centre-notifications',
              checked: false,
            },
          },
        ],
      },
      {
        data: {
          title: 'Supervision des opérations',
          value: '5-supervision-des-operations',
          checked: false,
        },
        children: [
          {
            data: {
              title: 'Suivi des recrutements CO',
              value: '5-1-suivi-recrutements-co',
              checked: false,
            },
          },
          {
            data: {
              title: 'Suivi des effectifs CO',
              value: '5-2-suivi-effectifs-co',
              checked: false,
            },
          },
        ],
      },
      {
        data: {
          title: 'Reporting SLA',
          value: '5-3-reporting-sla',
          checked: false,
        },
        children: [
          {
            data: {
              title: 'Analyse des gaps',
              value: '5-4-analyse-gaps',
              checked: false,
            },
          },
          {
            data: {
              title: 'Projections',
              value: '5-5-projections',
              checked: false,
            },
          },
        ],
      },
      {
        data: {
          title: 'Referentiel de Supervision',
          value: '6-referentiel-supervision',
          checked: false,
        },
        children: [
          {
            data: {
              title: 'Elements dedencheurs',
              value: '6-1-elements-dedencheurs',
              checked: false,
            },
          },
          {
            data: {
              title: 'Profils de Supervision',
              value: '6-2-profils-supervision',
              checked: false,
            },
          },
          {
            data: {
              title: 'Objectifs SLA',
              value: '6-3-objectifs-sla',
              checked: false,
            },
          },
        ],
      },
      {
        data: {
          title: 'Intervenants',
          value: '7-intervenants',
          checked: false,
        },
        children: [
          {
            data: {
              title: 'Exploitation',
              value: '7-1-exploitation',
              checked: false,
            },
          },
          {
            data: {
              title: 'Pvch',
              value: '7-2-pvch',
              checked: false,
            },
          },
          {
            data: {
              title: 'Formation',
              value: '7-3-formation',
              checked: false,
            },
          },
          {
            data: {
              title: 'Infges',
              value: '7-4-infges',
              checked: false,
            },
          },
          {
            data: {
              title: 'Equipes',
              value: '7-5-equipes',
              checked: false,
            },
          },
        ],
      },
      {
        data: {
          title: 'Parametres & Securite',
          value: '8-parametres-securite',
          checked: false,
        },
        children: [
          {
            data: {
              title: 'Utilisateurs',
              value: '8-1-utilisateurs',
              checked: false,
            },
          },
          {
            data: {
              title: 'Profils et habilitations',
              value: '8-2-profils-et-habilitations',
              checked: false,
            },
          },
          {
            data: {
              title: 'Journal des acces',
              value: '8-3-journal-acces',
              checked: false,
            },
          },
        ],
      },
    ];
  }
}
