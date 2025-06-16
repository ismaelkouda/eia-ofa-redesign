import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { TableActionButton } from '@core/interfaces/table';

@Injectable({ providedIn: 'root' })
export class ActionResolverService {
  constructor(private router: Router) {}

  getActionsByStatutAndRole(
    row: any,
    role: string,
    type: string,
    context?: any,
  ): TableActionButton[] {
    const statut = row.status;
    const actions: TableActionButton[] = [];

    const baseClass = 'p-button-rounded p-button-text p-button-sm mr-2';

    const view: TableActionButton = {
      label: '',
      icon: 'pi pi-eye',
      tooltipLabel: 'Visualiser',
      styleClass: `p-button-dark ${baseClass}`,
      callback: () =>
        context?.route &&
        this.router.navigate(['details', row.matricule], { relativeTo: context.route }),
    };

    const edit: TableActionButton = {
      label: '',
      icon: 'pi pi-pencil',
      tooltipLabel: 'Modifier',
      styleClass: `p-button-info ${baseClass}`,
      callback: () => console.log('Modifier :', row),
    };

    const plan: TableActionButton = {
      label: '',
      icon: 'pi pi-calendar-plus',
      tooltipLabel: 'Planifier',
      styleClass: `p-button-warning ${baseClass}`,
      callback: () => context?.openPlanification?.(row),
    };

    const validate: TableActionButton = {
      label: '',
      icon: 'pi pi-check',
      tooltipLabel: 'Valider',
      styleClass: `p-button-success ${baseClass}`,
      callback: () => console.log('Valider :', row),
    };

    const accept: TableActionButton = {
      label: '',
      icon: 'pi pi-thumbs-up',
      tooltipLabel: 'Accepter',
      styleClass: `p-button-success ${baseClass}`,
      callback: () => console.log('Accepter :', row),
    };

    const review: TableActionButton = {
      label: '',
      icon: 'pi pi-refresh',
      tooltipLabel: 'Faire la revue',
      styleClass: `p-button-primary ${baseClass}`,
      callback: () => console.log('Revue :', row),
    };

    const comment: TableActionButton = {
      label: '',
      icon: 'pi pi-comment',
      tooltipLabel: 'Commenter',
      styleClass: `p-button-secondary ${baseClass}`,
      callback: () => console.log('Commenter :', row),
    };

    switch (statut) {
      case 'initialized':
        if (role === 'N+1') actions.push(plan);
        if (['Agent', 'PVCH'].includes(role)) actions.push(view);
        break;
      case 'fixed':
        if (role === 'Agent') actions.push(view);
        if (role === 'N+1') actions.push(edit, plan);
        if (['N+2', 'GRH'].includes(role)) actions.push(view, plan);
        break;
      case 'planned':
        if (role === 'N+1') actions.push(review);
        if (['Agent', 'N+2', 'GRH'].includes(role)) actions.push(view);
        if (role === 'GRH') actions.push(plan);
        break;
      case 'reviewed':
        if (role === 'Agent') actions.push(view, accept);
        if (['N+1', 'N+2', 'GRH'].includes(role)) actions.push(view);
        break;
      case 'accepted':
        if (role === 'N+1') actions.push(validate);
        if (['Agent', 'N+2', 'GRH'].includes(role)) actions.push(view);
        break;
      case 'validated':
        if (role === 'N+2') actions.push(comment);
        if (['Agent', 'N+1', 'GRH'].includes(role)) actions.push(view);
        break;
      case 'approved':
        actions.push(view);
        break;
    }

    return actions;
  }

  getObjectiveActions(row: any, context?: any): TableActionButton[] {
    const baseClass = 'p-button-rounded p-button-text p-button-sm mr-2';

    const isLoading = context?.loadingObjectiveCode === row.objectiveCode;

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
        icon: 'pi pi-book',
        tooltipLabel: 'Voir le journal',
        styleClass: `p-button-secondary ${baseClass}`,
        callback: () => context?.onViewJournal?.(row),
      },
    ];
  }

}
