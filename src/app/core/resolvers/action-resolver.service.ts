import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { TableActionButton } from '@core/interfaces/table';

@Injectable({ providedIn: 'root' })
export class ActionResolverService {
  constructor(private router: Router) {}

  getActionsByStatutAndView(
    row: any,
    currentView: 'n1' | 'n2' | 'all-my-collaborators' | 'me',
    type: string,
    context?: any
  ): TableActionButton[] {
    const statut = row.status;
    const actions: TableActionButton[] = [];

    const baseClass = 'p-button-rounded p-button-text p-button-sm mr-2';

    const view: TableActionButton = {
      label: '',
      icon: 'pi pi-eye',
      tooltipLabel: 'Visualiser',
      styleClass: `p-button-dark mr-10 ${baseClass}`,
      callback: () => {
        if (row) {
          localStorage.setItem('employee', JSON.stringify(row));
        }
        if (context?.route) {
          this.router.navigate(
            ['details', row.employeeId],
            { relativeTo: context.route, state: { employee: row } }
          );
        }
      },
    };

    const edit: TableActionButton = {
      label: '',
      icon: 'pi pi-pencil',
      tooltipLabel: 'Modifier',
      styleClass: `p-button-info mr-10 ${baseClass}`,
      callback: () => console.log('Modifier :', row),
    };

    const fix: TableActionButton = {
      label: '',
      icon: 'emoji-fix-icon',
      tooltipLabel: 'Fixer',
      styleClass: `p-button-light mr-10 ${baseClass}`,
      callback: () => {
        if (row) {
          localStorage.setItem('employee', JSON.stringify(row));
        }
        if (context?.route) {
          this.router.navigate(
            ['details', row.employeeId],
            { relativeTo: context.route, state: { employee: row } }
          );
        }
      },
    };
    

    const plan: TableActionButton = {
      label: '',
      icon: 'pi pi-calendar-plus',
      tooltipLabel: 'Planifier',
      styleClass: `p-button-warning mr-10 ${baseClass}`,
      callback: () => context?.openPlanification?.(row),
    };

    const validate: TableActionButton = {
      label: '',
      icon: 'pi pi-check',
      tooltipLabel: 'Valider',
      styleClass: `p-button-success mr-10 ${baseClass}`,
      callback: () => console.log('Valider :', row),
    };

    const accept: TableActionButton = {
      label: '',
      icon: 'pi pi-thumbs-up',
      tooltipLabel: 'Accepter',
      styleClass: `p-button-success mr-10 ${baseClass}`,
      callback: () => console.log('Accepter :', row),
    };

    const review: TableActionButton = {
      label: '',
      icon: 'pi pi-refresh',
      tooltipLabel: 'Faire la revue',
      styleClass: `p-button-primary mr-10 ${baseClass}`,
      callback: () => console.log('Revue :', row),
    };

    const comment: TableActionButton = {
      label: '',
      icon: 'pi pi-comment',
      tooltipLabel: 'Commenter',
      styleClass: `p-button-secondary mr-10 ${baseClass}`,
      callback: () => console.log('Commenter :', row),
    };

    switch (statut) {
      case 'initialized':
        if (currentView === 'n1') actions.push(view, fix);
        else if (['n2', 'me', 'all-my-collaborators'].includes(currentView)) actions.push(view);
        break;
    
      case 'fixed':
        if (currentView === 'n1') {
          actions.push(view);
          const now = new Date();
          const planningDate = new Date(row.planForDate);
          if (planningDate > now) actions.push(plan);
        }
        if (['n2', 'me', 'all-my-collaborators'].includes(currentView)) actions.push(view);
        break;
    
      case 'reviewed':
        if (['n1', 'n2', 'me', 'all-my-collaborators'].includes(currentView)) actions.push(view);
        break;
    
      case 'accepted':
        if (['n1', 'n2', 'me', 'all-my-collaborators'].includes(currentView)) actions.push(view);
        break;
    
      case 'validated':
        if (['n1', 'n2', 'me', 'all-my-collaborators'].includes(currentView)) actions.push(view);
        break;
    
      default:
        actions.push(view);
        break;
    }
    


    return actions;
  }

  getObjectiveActions(row: any, context?: any): TableActionButton[] {
    const baseClass = 'p-button-rounded p-button-text p-button-sm mr-2';

    const isLoading = context?.loadingObjectiveCode === row.objectiveCode;
    const isLoadingJournal = context?.loadingJournalCode === row.objectiveCode;

    return [
      {
        label: '',
        icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-eye',
        tooltipLabel: 'Visualiser',
        styleClass: `p-button-dark ${baseClass} mr-10`,
        disabled: isLoading,
        callback: () => context?.onViewObjective?.(row),
      },
      {
        label: '',
        icon: isLoadingJournal ? 'pi pi-spin pi-spinner' : 'pi pi-book',
        tooltipLabel: 'Voir le journal',
        styleClass: `p-button-secondary ${baseClass}`,
        disabled: isLoadingJournal,
        callback: () => context?.onViewJournal?.(row),
      },
    ];
  }

}
