import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { TableActionButton } from '@core/interfaces/table';
import { Status } from '@core/constants/status.enum';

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

    const baseClass = 'p-button-rounded p-button-text table-action-btn mr-2';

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
        if (currentView === 'n1') actions.push(fix);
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
    const baseClass = 'p-button-rounded p-button-text table-action-btn mr-2';
    const status = row.status;
    const userRole = this.getUserRole();
    const actions: TableActionButton[] = [];

    const isLoading = context?.loadingObjectiveCode === row.objectiveCode;
    const isLoadingJournal = context?.loadingJournalCode === row.objectiveCode;

    // Action de visualisation toujours disponible
    actions.push({
      label: '',
      icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-eye',
      tooltipLabel: 'Visualiser',
      styleClass: `p-button-dark ${baseClass} p-button-sm mr-10`,
      disabled: isLoading,
      callback: () => context?.onViewObjective?.(row),
    });

    // Action journal toujours disponible
    actions.push({
      label: '',
      icon: isLoadingJournal ? 'pi pi-spin pi-spinner' : 'pi pi-book',
      tooltipLabel: 'Voir le journal',
      styleClass: `p-button-secondary ${baseClass} p-button-sm mr-10`,
      disabled: isLoadingJournal,
      callback: () => context?.onViewJournal?.(row),
    });

    // Actions selon le statut et le rôle
    switch (status) {
      case Status.INITIALISE:
        if (userRole === 'n1') {
          // N+1 peut modifier les objectifs initialisés
          actions.push({
            label: '',
            icon: 'pi pi-pencil',
            tooltipLabel: 'Modifier',
            styleClass: `p-button-info ${baseClass}`,
            callback: () => context?.onEditObjective?.(row),
          });
        }
        break;

      case Status.FIXE:
        if (userRole === 'n1') {
          const now = new Date();
          const planningDate = new Date(row.planForDate || row.fixedAt);
          
          // Vérifier si la date de planification est atteinte
          if (planningDate <= now) {
            actions.push({
              label: '',
              icon: 'pi pi-pencil',
              tooltipLabel: 'Modifier',
              styleClass: `p-button-info ${baseClass}`,
              callback: () => context?.onEditObjective?.(row),
            });
          }
        }
        break;

      case Status.REVU:
        if (userRole === 'n1') {
          actions.push({
            label: '',
            icon: 'pi pi-comment',
            tooltipLabel: 'Ajouter un commentaire',
            styleClass: `p-button-secondary ${baseClass}`,
            callback: () => context?.onAddComment?.(row),
          });
          actions.push({
            label: '',
            icon: 'pi pi-thumbs-up',
            tooltipLabel: 'Accepter',
            styleClass: `p-button-success ${baseClass}`,
            callback: () => context?.onAcceptObjective?.(row),
          });
        }
        break;

      case Status.ACCEPTE_OBJECTIF:
        if (userRole === 'n1') {
          actions.push({
            label: '',
            icon: 'pi pi-check',
            tooltipLabel: 'Valider',
            styleClass: `p-button-success ${baseClass}`,
            callback: () => context?.onValidateObjective?.(row),
          });
        }
        break;

      case Status.VALIDE:
        if (userRole === 'n2') {
          actions.push({
            label: '',
            icon: 'pi pi-check-circle',
            tooltipLabel: 'Approuver',
            styleClass: `p-button-success ${baseClass}`,
            callback: () => context?.onApproveObjective?.(row),
          });
        }
        break;
    }

    return actions;
  }

  getObjectiveBulkActions(objectives: any[], context?: any): any[] {
    const userRole = this.getUserRole();
    const employeeStatus = context?.employeeStatus;
    let action: any = null;

    // N+1
    if (userRole === 'n1') {
      if (employeeStatus === Status.INITIALISE) {
        action = {
          label: 'Fixer tous les objectifs',
          icon: 'pi pi-check-square',
          styleClass: 'btn btn-primary',
          action: 'fix-all-objectifs',
        };
      } else if (employeeStatus === Status.FIXE) {
        action = {
          label: 'Valider la revue en masse',
          icon: 'pi pi-check-circle',
          styleClass: 'btn btn-primary',
          action: 'validate-review-bulk',
        };
      } else if (employeeStatus === Status.REVU) {
        action = {
          label: 'Accepter tous',
          icon: 'pi pi-thumbs-up',
          styleClass: 'btn btn-primary',
          action: 'accept-all-objectives',
        };
      } else if (employeeStatus === Status.ACCEPTE_OBJECTIF) {
        action = {
          label: 'Valider tous',
          icon: 'pi pi-check',
          styleClass: 'btn btn-primary',
          action: 'validate-all-objectives',
        };
      }
    }
    // N+2
    if (userRole === 'n2' && employeeStatus === Status.VALIDE) {
      action = {
        label: 'Approuver tous',
        icon: 'pi pi-check-circle',
        styleClass: 'btn btn-primary',
        action: 'approve-all-objectives',
      };
    }
    return action ? [action] : [];
  }

  private getUserRole(): 'n1' | 'n2' | 'me' | 'all-my-collaborators' {
    const path = window.location.pathname;
    if (path.includes('/employee/me')) return 'me';
    if (path.includes('/employee/n1')) return 'n1';
    if (path.includes('/employee/n2')) return 'n2';
    if (path.includes('/employee/all-my-collaborators')) return 'all-my-collaborators';
    return 'n1'; // fallback
  }
}
