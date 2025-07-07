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

    actions.push({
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
    });

    // Ajouter le bouton Voir le journal
    actions.push({
      label: '',
      icon: 'pi pi-book',
      tooltipLabel: 'Voir le journal',
      styleClass: `p-button-secondary mr-10 ${baseClass}`,
      callback: () => context?.onViewJournal?.(row),
    });

    switch (statut) {
      case 'initialized':
      case Status.INITIALISE:
        if (currentView === 'n1') {
          actions.length = 0;
          actions.push({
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
          });
          actions.push({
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
          });
        }
        break;
      case 'fixed':
      case Status.FIXE:
        if (currentView === 'n1') {
          actions.length = 0;
          actions.push({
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
          });
          const isPlanned = row.isPlanned;
          const planForDate = row.planForDate;
          const now = new Date();
          let planDateReached = false;
          if (planForDate) {
            const planDate = new Date(planForDate.replace(' ', 'T'));
            planDateReached = planDate <= now;
          }
          if (isPlanned && planDateReached) {
            actions.push({
              label: '',
              icon: 'pi pi-check',
              tooltipLabel: 'Faire la revue',
              styleClass: `p-button-success ${baseClass}`,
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
            });
          }
          actions.push({
            label: '',
            icon: 'pi pi-calendar',
            tooltipLabel: 'Planifier',
            styleClass: `p-button-warning ${baseClass}`,
            callback: () => context?.openPlanification?.(row),
          });
        }
        break;
      case 'reviewed':
      case Status.REVU:
        if (currentView === 'me') {
          actions.push({
            label: '',
            icon: 'pi pi-thumbs-up',
            tooltipLabel: 'Accepter',
            styleClass: `p-button-success ${baseClass}`,
            callback: () => context?.onAcceptObjective?.(row),
          });
        }
        break;
      case 'accepted':
      case Status.ACCEPTE_OBJECTIF:
        if (currentView === 'n1') {
          actions.push({
            label: '',
            icon: 'pi pi-check',
            tooltipLabel: 'Valider',
            styleClass: `p-button-success ${baseClass}`,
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
          });
        }
        break;
      case 'validated':
      case Status.VALIDE:
        if (currentView === 'n2') {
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

  getObjectiveActions(row: any, context?: any): TableActionButton[] {
    const baseClass = 'p-button-rounded p-button-text table-action-btn mr-2';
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

    // Logique différente selon le rôle
    if (userRole === 'me') {
      // Pour l'agent (me) : utiliser le status global de l'API
      const currentStatus = context?.currentStatus;
      switch (currentStatus) {
        case 'reviewed':
        case Status.REVU:
          // Agent peut accepter (par objectif) avec commentaire
          actions.push({
            label: '',
            icon: 'pi pi-thumbs-up',
            tooltipLabel: 'Accepter',
            styleClass: `p-button-success ${baseClass}`,
            callback: () => context?.onAcceptObjective?.(row),
          });
          break;
      }
    } else {
      // Pour N+1 et autres : utiliser le status de l'objectif individuel
      const status = row.status;
      switch (status) {
        case Status.INITIALISE:
          if (userRole === 'n1') {
            actions.push({
              label: '',
              icon: 'emoji-fix-icon',
              tooltipLabel: 'Fixer',
              styleClass: `p-button-light ${baseClass}`,
              callback: () => context?.onEditObjective?.(row),
            });
          }
          break;
        case Status.FIXE:
          if (userRole === 'n1') {
            // Vérifier si la planification est atteinte pour afficher "Faire la revue"
            const isPlannedRaw = context?.employee?.isPlanned;
            const isPlanned = isPlannedRaw === true || isPlannedRaw === 'true' || isPlannedRaw === 1;
            const planForDate = context?.employee?.planForDate;
            let planDateReached = false;
            if (isPlanned && planForDate) {
              const planDate = new Date(planForDate.replace(' ', 'T'));
              const now = new Date();
              planDateReached = planDate <= now;
            }
            
            if (isPlanned && planDateReached) {
              actions.push({
                label: '',
                icon: 'pi pi-check',
                tooltipLabel: 'Faire la revue',
                styleClass: `p-button-success ${baseClass}`,
                callback: () => context?.onValidateReviewObjective?.(row),
              });
            }
            
            // Toujours afficher le bouton Modifier
            actions.push({
              label: '',
              icon: 'pi pi-pencil',
              tooltipLabel: 'Modifier',
              styleClass: `p-button-info ${baseClass}`,
              callback: () => context?.onEditObjective?.(row),
            });
          }
          break;
        case Status.VALIDE:
          if (userRole === 'n2') {
            // N+2 peut approuver (par objectif) avec commentaire
            actions.push({
              label: '',
              icon: 'pi pi-check-circle',
              tooltipLabel: 'Approuver',
              styleClass: `p-button-success ${baseClass}`,
              callback: () => context?.onApproveObjective?.(row),
            });
          }
          break;
        case Status.ACCEPTE_OBJECTIF:
          if (userRole === 'n1') {
            // N+1 peut valider (par objectif) avec commentaire
            actions.push({
              label: '',
              icon: 'pi pi-check',
              tooltipLabel: 'Valider',
              styleClass: `p-button-success ${baseClass}`,
              callback: () => context?.onValidateObjective?.(row),
            });
          }
          break;
      }
    }

    return actions;
  }

  getObjectiveBulkActions(objectives: any[], context?: any): any[] {
    const userRole = this.getUserRole();
    let actions: any[] = [];

    if (userRole === 'me') {
      // Pour l'agent (me) : utiliser le status global de l'API
      const currentStatus = context?.currentStatus;
      // Agent : Accepter tous (en masse) avec commentaire
      if (currentStatus === Status.REVU || currentStatus === 'reviewed') {
        actions.push({
          label: 'Accepter tous',
          icon: '',
          styleClass: 'btn btn-primary',
          action: 'accept-all-objectives-with-comment',
          callback: () => context?.onAcceptAllObjectivesWithComment?.(),
        });
      }
    } else {
      // Pour N+1 et N+2 : utiliser le status de l'objectif individuel
      const employeeStatus = context?.employeeStatus || context?.employee?.status || objectives[0]?.status;
      if (userRole === 'n1') {
        if (employeeStatus === Status.INITIALISE || employeeStatus === 'INITIALISE') {
          actions.push({
            label: 'Fixer tous les objectifs',
            icon: '',
            styleClass: 'btn btn-primary',
            action: 'fix-all-objectives',
            callback: () => context?.onFixAllObjectives?.(),
          });
        } else if (employeeStatus === Status.FIXE || employeeStatus === 'FIXE') {
          const isPlannedRaw = context?.employee?.isPlanned;
          const isPlanned = isPlannedRaw === true || isPlannedRaw === 'true' || isPlannedRaw === 1;
          const planForDate = context?.employee?.planForDate;
          let planDateReached = false;
          let planDate = null;
          const now = new Date();
          if (isPlanned && planForDate) {
            planDate = new Date(planForDate.replace(' ', 'T'));
            planDateReached = planDate <= now;
          }
          if (isPlanned && planDateReached) {
            actions.push({
              label: 'Valider la revue en masse',
              icon: '',
              styleClass: 'btn btn-primary',
              action: 'validate-review-bulk',
              callback: () => context?.onValidateReviewObjectives?.(),
            });
          } else {
            actions.push({
              label: 'Fixer tous les objectifs',
              icon: '',
              styleClass: 'btn btn-primary',
              action: 'fix-all-objectives',
              callback: () => context?.onFixAllObjectives?.(),
            });
          }
        } else if (employeeStatus === Status.ACCEPTE_OBJECTIF || employeeStatus === 'accepted') {
          // N+1 peut valider tous les objectifs acceptés (en masse) avec commentaire
          actions.push({
            label: 'Valider tous les objectifs',
            icon: '',
            styleClass: 'btn btn-primary',
            action: 'validate-all-objectives',
            callback: () => context?.onValidateAllObjectivesWithComment?.(),
          });
        }
      }
      // N+2 : Approuver tous (en masse) avec commentaire
      if (userRole === 'n2' && employeeStatus === Status.VALIDE) {
        actions.push({
          label: 'Approuver tous',
          icon: '',
          styleClass: 'btn btn-primary',
          action: 'approve-all-objectives',
          callback: () => context?.onApproveAllObjectivesWithComment?.(),
        });
      }
    }
    return actions;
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
