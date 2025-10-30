import { Injectable } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TableActionButton } from '@core/interfaces/table';
import { Status } from '@core/constants/status.enum';
import { ObjectiveDetailModalComponent } from '@presenter/components/objective-detail/objective-detail-modal.component';
import { TableRefreshService } from '@core/services/table-refresh.service';

@Injectable({ providedIn: 'root' })
export class ActionResolverService {
  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private modalService: NgbModal,
    private tableRefreshService: TableRefreshService
  ) { }

  getActionsByStatutAndView(
    row: any,
    currentView: 'n1' | 'n2' | 'all-my-collaborators' | 'my-structure' | 'me',
    type: string,
    context?: any
  ): TableActionButton[] {
    console.log('🚀 DEBUG: getActionsByStatutAndView appelée avec:', {
      row,
      currentView,
      type,
      context
    });

    const statut = row.status;
    const actions: TableActionButton[] = [];
    const baseClass = 'p-button-rounded p-button-text table-action-btn mr-2';
    const isEIA = this.isEIAContext();

    // Si c'est un contexte EIA, utiliser la logique EIA
    if (isEIA) {
      return this.getEIAActions(row, currentView, context, actions, baseClass);
    }

    // Si c'est un contexte API de campagne, utiliser la logique API de campagne
    if (this.isCampaignApiContext()) {
      return this.getCampaignApiActions(row, currentView, context, actions, baseClass);
    }

    // Si c'est un contexte API-variations, gérer les actions selon le statut pour n1, n2, all-my-collaborators
    // MAIS seulement si ce n'est PAS un contexte de campagne API (pour éviter les duplications)
    if (this.isApiVariationsContext() && !this.isCampaignApiContext()) {
      if (currentView === 'all-my-collaborators' || currentView === 'n1' || currentView === 'n2' || currentView === 'my-structure') {
        // Gérer les actions selon le statut pour API-variations
        console.log('🔍 DEBUG: Contexte API-variations détecté, statut:', statut, 'currentView:', currentView);

        if (statut === 'initialized' || statut === Status.INITIALISE) {
          if (currentView === 'n1') {
            console.log('✅ DEBUG: Ajout de l\'action Fixer pour n1 (API-variations)');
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
                  const cleanEmployee = { ...row };
                  delete cleanEmployee.actions;
                  this.router.navigate(
                    ['details', row.employeeId, 'fix'],
                    { relativeTo: context?.route, state: { employee: cleanEmployee } }
                  );
                }
              },
            });
          }
        } else if (statut === 'fixed' || statut === Status.FIXE) {
          if (currentView === 'n1') {
            const isPlanned = row.isPlanned;
            const planForDate = row.planForDate;
            const now = new Date();
            let planDateReached = false;
            if (planForDate) {
              const planDate = new Date(planForDate.replace(' ', 'T'));
              planDateReached = planDate <= now;
            }

            // Toujours ajouter l'action "Planifier" (ou "Réplanifier" si déjà planifié)
            console.log('✅ DEBUG: Ajout de l\'action Planifier pour n1 (API-variations)');
            actions.push({
              label: '',
              icon: 'pi pi-calendar',
              tooltipLabel: isPlanned ? 'Réplanifier' : 'Planifier',
              styleClass: `p-button-warning mr-10 ${baseClass}`,
              callback: () => {
                if (context?.openPlanification) {
                  context.openPlanification(row);
                } else {
                  console.log('❌ DEBUG: openPlanification non disponible dans le contexte');
                }
              },
            });

            // Si la date est atteinte, ajouter aussi l'action "Faire la revue"
            if (isPlanned && planDateReached) {
              console.log('✅ DEBUG: Ajout de l\'action "Faire la revue" pour n1 (API-variations) - date atteinte');
              actions.push({
                label: '',
                icon: 'pi pi-check',
                tooltipLabel: 'Faire la revue',
                styleClass: `p-button-success mr-10 ${baseClass}`,
                callback: () => {
                  if (row) {
                    localStorage.setItem('employee', JSON.stringify(row));
                  }
                  if (context?.route) {
                    const cleanEmployee = { ...row };
                    delete cleanEmployee.actions;
                    this.router.navigate(
                      ['details', row.employeeId, 'review'],
                      { relativeTo: context?.route, state: { employee: cleanEmployee } }
                    );
                  }
                },
              });
            }
          }
        } else if (statut === 'accepted' || statut === Status.ACCEPTE_OBJECTIF) {
          if (currentView === 'n1') {
            console.log('✅ DEBUG: Ajout de l\'action Valider pour n1 (API-variations) - statut accepted');
            actions.push({
              label: '',
              icon: 'pi pi-check',
              tooltipLabel: 'Valider',
              styleClass: `p-button-success mr-10 ${baseClass}`,
              callback: () => {
                if (row) {
                  localStorage.setItem('employee', JSON.stringify(row));
                }
                if (context?.route) {
                  const cleanEmployee = { ...row };
                  delete cleanEmployee.actions;
                  this.router.navigate(
                    ['details', row.employeeId, 'validate'],
                    { relativeTo: context?.route, state: { employee: cleanEmployee } }
                  );
                }
              },
            });
          }
        } else if (statut === 'validated' || statut === Status.VALIDE) {
          if (currentView === 'n2' || currentView === 'all-my-collaborators') {
            console.log('✅ DEBUG: Ajout de l\'action Approuver pour n2/all-collaborators (API-variations) - statut validated');
            actions.push({
              label: '',
              icon: 'pi pi-thumbs-up',
              tooltipLabel: 'Approuver',
              styleClass: `p-button-success mr-10 ${baseClass}`,
              callback: () => {
                if (row) {
                  localStorage.setItem('employee', JSON.stringify(row));
                }
                if (context?.route) {
                  const cleanEmployee = { ...row };
                  delete cleanEmployee.actions;
                  this.router.navigate(
                    ['details', row.employeeId, 'approve'],
                    { relativeTo: context?.route, state: { employee: cleanEmployee } }
                  );
                }
              },
            });
          }
        }

        // Pour my-structure : Ajouter l'action de réaffectation pour tous les statuts
        if (currentView === 'my-structure') {
          console.log('✅ DEBUG: Ajout de l\'action Réaffecter pour my-structure (API-variations)');
          this.addReassignmentActionApi(actions, row, context, baseClass);
        }

        // Toujours ajouter "Visualiser"
        actions.push({
          label: '',
          icon: 'pi pi-eye',
          tooltipLabel: 'Visualiser',
          styleClass: `p-button-info ${baseClass}`,
          disabled: false,
          callback: () => {
            if (row) {
              localStorage.setItem('employee', JSON.stringify(row));
            }
            console.log('🔍 DEBUG: Action "Visualiser" (API-variations) appelée');

            if (context?.onViewObjective) {
              context.onViewObjective(row);
            } else if (context?.route) {
              const cleanEmployee = { ...row };
              delete cleanEmployee.actions;
              this.router.navigate(
                ['details', row.employeeId, 'view'],
                { relativeTo: context.route, state: { employee: cleanEmployee } }
              );
            }
          },
        });
        return actions;
      }
    }

    switch (statut) {
      case 'initialized':
      case Status.INITIALISE:
        console.log('🔍 DEBUG: Statut initialized détecté, currentView:', currentView);
        if (currentView === 'n1') {
          console.log('✅ DEBUG: Ajout de l\'action Fixer pour n1');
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
                // Créer un objet propre sans les fonctions pour éviter DataCloneError
                const cleanEmployee = { ...row };
                delete cleanEmployee.actions; // Supprimer les actions qui contiennent des fonctions
                this.router.navigate(
                  ['details', row.employeeId, 'fix'],
                  { relativeTo: context?.route, state: { employee: cleanEmployee } }
                );
              }
            },
          });
        } else {
          console.log('❌ DEBUG: currentView n\'est pas n1:', currentView);
        }
        break;
      case 'fixed':
      case Status.FIXE:
        if (currentView === 'n1') {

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
                  // Créer un objet propre sans les fonctions pour éviter DataCloneError
                  const cleanEmployee = { ...row };
                  delete cleanEmployee.actions; // Supprimer les actions qui contiennent des fonctions
                  this.router.navigate(
                    ['details', row.employeeId, 'review'],
                    { relativeTo: context?.route, state: { employee: cleanEmployee } }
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
                // Créer un objet propre sans les fonctions pour éviter DataCloneError
                const cleanEmployee = { ...row };
                delete cleanEmployee.actions; // Supprimer les actions qui contiennent des fonctions
                this.router.navigate(
                  ['details', row.employeeId, 'validate'],
                  { relativeTo: context?.route, state: { employee: cleanEmployee } }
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
      case 'completed':
      case Status.TERMINE:
      case Status.COMPLETE:
        // Pour le statut "Effectué", toujours afficher "Visualiser"
        actions.push({
          label: '',
          icon: 'pi pi-eye',
          tooltipLabel: 'Visualiser',
          styleClass: `p-button-info ${baseClass}`,
          callback: () => {
            if (row) {
              localStorage.setItem('employee', JSON.stringify(row));
            }
            // Utiliser le callback du contexte pour ouvrir un modal au lieu de rediriger
            console.log('🔍 DEBUG: Action "Visualiser" appelée');
            console.log('- Context:', context);
            console.log('- Has onViewObjective:', !!context?.onViewObjective);
            console.log('- Row:', row);

            if (context?.onViewObjective) {
              console.log('✅ Utilisation du callback modal');
              context.onViewObjective(row);
            } else if (context?.route) {
              console.log('⚠️ Fallback: redirection car callback non disponible');
              // Fallback: redirection si le callback n'est pas disponible
              const cleanEmployee = { ...row };
              delete cleanEmployee.actions;
              this.router.navigate(
                ['details', row.employeeId, 'view'],
                { relativeTo: context?.route, state: { employee: cleanEmployee } }
              );
            } else {
              console.log('❌ Aucun callback ni route disponible');
            }
          },
        });
        break;
    }
    return actions;
  }

  private getEIAActions(
    row: any,
    currentView: 'n1' | 'n2' | 'all-my-collaborators' | 'my-structure' | 'me',
    context?: any,
    baseActions?: TableActionButton[],
    baseClass?: string
  ): TableActionButton[] {
    console.log('🔍 DEBUG: getEIAActions appelée');
    console.log('- Row:', row);
    console.log('- CurrentView:', currentView);
    console.log('- Context:', context);
    console.log('- Has onViewObjective:', !!context?.onViewObjective);
    const statut = row.status;
    const actions: TableActionButton[] = baseActions || [];
    const baseClassValue = baseClass || 'p-button-rounded p-button-text table-action-btn mr-2';

    switch (statut) {
      case 'initialized':
      case Status.INITIALISE:
        if (currentView === 'me') {
          // Agent : Vérifier si planifié
          const isPlanned = row.isPlanned;
          const planForDate = row.planForDate;
          const now = new Date();
          let planDateReached = false;
          if (isPlanned && planForDate) {
            const planDate = new Date(planForDate.replace(' ', 'T'));
            planDateReached = planDate <= now;
          }

          if (isPlanned && planDateReached) {
            // Date atteinte : Voir la fiche et simuler
            actions.push({
              label: '',
              icon: 'pi pi-eye',
              tooltipLabel: 'Voir',
              styleClass: `p-button-info ${baseClassValue}`,
              callback: () => {
                const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;

                if (eiaNumber) {
                  // Utiliser la même logique que pour n2 avec des chemins absolus
                  const isFinalCampaign = this.isFinalCampaignContext();
                  const basePath = isFinalCampaign ? '/final-campaign/eia/employee/all-my-collaborators/evaluation' : '/halfway-campaign/eia/employee/all-my-collaborators/evaluation';

                  console.log('🔍 ALL-MY-COLLABORATORS Navigation Debug:');
                  console.log('- Current URL:', this.router.url);
                  console.log('- Base path:', basePath);
                  console.log('- EIA Number:', eiaNumber);

                  // Préparer les données pour la visualisation
                  const rowDataWithView = {
                    ...row,
                    isSimulated: false,
                    isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                  };

                  // Stocker les données de la ligne pour les récupérer dans le composant
                  localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

                  this.router.navigate([basePath, eiaNumber], {
                    queryParams: {
                      typeSheet: 'normal',
                      isSimulated: rowDataWithView.isSimulated.toString(),
                      isSubmitted: rowDataWithView.isSubmitted.toString()
                    }
                  });
                }
              },
            });
            actions.push({
              label: '',
              icon: 'pi pi-play',
              tooltipLabel: 'Simuler',
              styleClass: `p-button-warning ${baseClassValue}`,
              callback: () => {
                const eiaNumber = row.eiaNumber;
                if (eiaNumber) {
                  // Construire le chemin relatif au contexte actuel
                  const basePath = this.buildRelativePath(context, 'view', eiaNumber);
                  this.router.navigate([basePath], {
                    relativeTo: context?.route,
                    queryParams: {
                      typeSheet: 'simulated',
                      isSimulated: 'true',
                      isSubmitted: 'false'
                    }
                  });
                }
              },
            });
          }
        } else if (currentView === 'n1') {
          // N+1 : Vérifier si planifié
          const isPlanned = row.isPlanned;
          const planForDate = row.planForDate;
          const now = new Date();
          let planDateReached = false;
          if (isPlanned && planForDate) {
            const planDate = new Date(planForDate.replace(' ', 'T'));
            planDateReached = planDate <= now;
          }

          if (isPlanned && !planDateReached) {
            // Date pas encore atteinte : Simuler
            actions.push({
              label: '',
              icon: 'pi pi-play',
              tooltipLabel: 'Simuler',
              styleClass: `p-button-warning ${baseClassValue}`,
              callback: () => {
                const eiaNumber = row.eiaNumber;
                if (eiaNumber) {
                  const isFinalCampaign = this.isFinalCampaignContext();
                  const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n1/evaluation' : '/halfway-campaign/eia/employee/n1/evaluation';

                  // Préparer les données avec isSimulated = true pour la simulation
                  const rowDataWithSimulation = {
                    ...row,
                    isSimulated: true,
                    isSubmitted: false
                  };

                  // Stocker les données de la ligne pour les récupérer dans le composant
                  localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithSimulation));

                  this.router.navigate([basePath, eiaNumber], {
                    relativeTo: context?.route,
                    queryParams: {
                      typeSheet: 'simulated',
                      isSimulated: 'true',
                      isSubmitted: 'false'
                    }
                  });
                }
              },
            });
          } else if (isPlanned && planDateReached) {
            // Date atteinte : Évaluer
            actions.push({
              label: '',
              icon: 'pi pi-check',
              tooltipLabel: 'Évaluer',
              styleClass: `p-button-success ${baseClassValue}`,
              callback: () => {
                const eiaNumber = row.eiaNumber;
                if (eiaNumber) {
                  const isFinalCampaign = this.isFinalCampaignContext();
                  const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n1/evaluation' : '/halfway-campaign/eia/employee/n1/evaluation';

                  // Préparer les données avec isSimulated = false et isSubmitted selon le statut
                  const rowDataWithEvaluation = {
                    ...row,
                    isSimulated: false,
                    isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                  };

                  // Stocker les données de la ligne pour les récupérer dans le composant
                  localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithEvaluation));

                  this.router.navigate([basePath, eiaNumber], {
                    relativeTo: context?.route,
                    queryParams: {
                      typeSheet: 'normal',
                      status: row.status,
                      isSimulated: row.isSimulated?.toString() || 'false',
                      isSubmitted: row.isSubmitted?.toString() || 'false',
                    }
                  });
                }
              },
            });
          }

          // Toujours possible de planifier/replanifier
          actions.push({
            label: '',
            icon: 'pi pi-calendar',
            tooltipLabel: 'Planifier',
            styleClass: `p-button-warning ${baseClassValue}`,
            callback: () => context?.openPlanification?.(row),
          });
        } else if (currentView === 'my-structure') {
          // Vue my-structure : Bouton de réaffectation pour tous les statuts
          this.addReassignmentAction(actions, row, context, baseClassValue);
        }
        // N+2 : Aucune action pour initialized
        break;

      case 'submitted':
      case Status.SOUMIS:
        if (currentView === 'me') {
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Voir',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;

              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/me/view' : '/halfway-campaign/eia/me/view';

                // Préparer les données pour la visualisation
                const rowDataWithView = {
                  ...row,
                  isSimulated: false,
                  isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                };

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: {
                    typeSheet: 'normal',
                    isViewOnly: 'true',
                    isSimulated: row.isSimulated?.toString() || 'false',
                    isSubmitted: row.isSubmitted?.toString() || 'false'
                  }
                });
              }
            },
          });
        } else if (currentView === 'n1') {
          // N+1 : Vérifier la date de planification
          const isPlanned = row.isPlanned;
          const planForDate = row.planForDate;
          const now = new Date();
          let planDateReached = false;
          if (isPlanned && planForDate) {
            const planDate = new Date(planForDate.replace(' ', 'T'));
            planDateReached = planDate <= now;
          }

          // Toujours possible de planifier
          actions.push({
            label: '',
            icon: 'pi pi-calendar',
            tooltipLabel: 'Planifier',
            styleClass: `p-button-warning ${baseClassValue}`,
            callback: () => context?.openPlanification?.(row),
          });

          if (!planDateReached || !planForDate) {
            // Date pas encore atteinte ou null : Simuler
            actions.push({
              label: '',
              icon: 'pi pi-play',
              tooltipLabel: 'Simuler',
              styleClass: `p-button-warning ${baseClassValue}`,
              callback: () => {
                // Récupérer l'eiaNumber depuis différentes sources possibles
                const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
                if (eiaNumber) {
                  const isFinalCampaign = this.isFinalCampaignContext();
                  const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n1/evaluation' : '/halfway-campaign/eia/employee/n1/evaluation';

                  // Préparer les données avec isSimulated = true pour la simulation
                  const rowDataWithSimulation = {
                    ...row,
                    isSimulated: true,
                    isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                  };

                  // Stocker les données de la ligne pour les récupérer dans le composant
                  localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithSimulation));

                  this.router.navigate([basePath, eiaNumber], {
                    relativeTo: context?.route,
                    queryParams: {
                      typeSheet: 'simulated',
                      isSimulated: 'true',
                      isSubmitted: 'false'
                    }
                  });
                } else {
                  console.error('ActionResolver - Simuler - Aucun eiaNumber trouvé dans la ligne:', row);
                }
              },
            });
          } else if (planDateReached) {
            // Date atteinte : Évaluer
            actions.push({
              label: '',
              icon: 'pi pi-check',
              tooltipLabel: 'Évaluer',
              styleClass: `p-button-success ${baseClassValue}`,
              callback: () => {
                // Récupérer l'eiaNumber depuis différentes sources possibles
                const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;

                if (eiaNumber) {
                  const isFinalCampaign = this.isFinalCampaignContext();
                  const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n1/evaluation' : '/halfway-campaign/eia/employee/n1/evaluation';

                  // Préparer les données avec isSimulated = false et isSubmitted selon le statut
                  const rowDataWithEvaluation = {
                    ...row,
                    isSimulated: false,
                    isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                  };

                  // Stocker les données de la ligne pour les récupérer dans le composant
                  localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithEvaluation));

                  this.router.navigate([basePath, eiaNumber], {
                    relativeTo: context?.route,
                    queryParams: {
                      typeSheet: 'normal',
                      status: row.status,
                      isSimulated: row.isSimulated?.toString() || 'false',
                      isSubmitted: row.isSubmitted?.toString() || 'false',
                    }
                  });
                } else {
                  console.error('ActionResolver - Évaluer - Aucun eiaNumber trouvé dans la ligne:', row);
                }
              },
            });
          }
        } else if (currentView === 'my-structure') {
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-success ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/my-structure/evaluation' : '/halfway-campaign/eia/employee/my-structure/evaluation';

                // Préparer les données avec isSimulated = false et isSubmitted selon le statut
                const rowDataWithView = {
                  ...row,
                  isSimulated: false,
                  isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                };

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: {
                    typeSheet: 'normal',
                    status: row.status,
                    isSimulated: row.isSimulated?.toString() || 'false',
                    isSubmitted: row.isSubmitted?.toString() || 'false',
                  }
                });
              } else {
                console.error('ActionResolver - Visualiser My-Structure Submitted - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });

          this.addReassignmentAction(actions, row, context, baseClassValue);
        }
        // N+2 : Aucune action pour submitted
        break;
      case 'completed':
      case Status.TERMINE:
        if (currentView === 'me') {
          // Agent : Accepter l'évaluation
          actions.push({
            label: '',
            icon: 'pi pi-check',
            tooltipLabel: 'Accepter',
            styleClass: `p-button-success ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                // Utiliser la même approche que me-halfway.component
                const basePath = isFinalCampaign ? '/final-campaign/eia/me/view' : '/halfway-campaign/eia/me/view';

                // Préparer les données avec isSimulated = false et isSubmitted selon le statut
                const rowDataWithAccept = {
                  ...row,
                  isSimulated: false,
                  isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                };

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithAccept));

                // Pour l'acceptation, utiliser typeSheet "normal" pour permettre à l'agent d'accepter
                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: {
                    typeSheet: 'normal',
                    status: row.status,
                    isSimulated: row.isSimulated?.toString() || 'false',
                    isSubmitted: row.isSubmitted?.toString() || 'false',
                    isViewOnly: 'true'
                  }
                });
              } else {
                console.error('ActionResolver - Accepter - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });
        } else if (currentView === 'n1') {
          // N+1 : Consultation uniquement
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;

              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n1/evaluation' : '/halfway-campaign/eia/employee/n1/evaluation';

                // Préparer les données pour la visualisation
                const rowDataWithView = {
                  ...row,
                  isSimulated: false,
                  isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                };

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: {
                    typeSheet: 'normal',
                    isViewOnly: 'true',
                    isSimulated: row.isSimulated?.toString() || 'false',
                    isSubmitted: row.isSubmitted?.toString() || 'false'
                  }
                });
              }
            },
          });
        } else if (currentView === 'n2') {
          // N+2 : Droit de lecture
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;

              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n2/evaluation' : '/halfway-campaign/eia/employee/n2/evaluation';

                // Préparer les données pour la visualisation
                const rowDataWithView = {
                  ...row,
                  isSimulated: false,
                  isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                };

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: {
                    typeSheet: 'normal',
                    isViewOnly: 'true',
                    isSimulated: row.isSimulated?.toString() || 'false',
                    isSubmitted: row.isSubmitted?.toString() || 'false'
                  }
                });
              }
            },
          });
        } else if (currentView === 'my-structure') {
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-success ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/my-structure/evaluation' : '/halfway-campaign/eia/employee/my-structure/evaluation';

                // Préparer les données avec isSimulated = false et isSubmitted selon le statut
                const rowDataWithView = {
                  ...row,
                  isSimulated: false,
                  isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                };

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: {
                    typeSheet: 'normal',
                    status: row.status,
                    isSimulated: row.isSimulated?.toString() || 'false',
                    isSubmitted: row.isSubmitted?.toString() || 'false',
                  }
                });
              } else {
                console.error('ActionResolver - Visualiser My-Structure Completed - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });

          this.addReassignmentAction(actions, row, context, baseClassValue);
        }
        break;
      case 'accepted':
      case Status.ACCEPTE_OBJECTIF:
        if (currentView === 'me') {
          // Agent : Consultation uniquement (déjà accepté)
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/me/view' : '/halfway-campaign/eia/me/view';

                // Préparer les données avec isSimulated = false et isSubmitted selon le statut
                const rowDataWithView = {
                  ...row,
                  isSimulated: false,
                  isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                };

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: {
                    typeSheet: 'normal',
                    status: row.status,
                    isSimulated: row.isSimulated?.toString() || 'false',
                    isSubmitted: row.isSubmitted?.toString() || 'false',
                  }
                });
              } else {
                console.error('ActionResolver - Visualiser Agent - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });
        } else if (currentView === 'n1') {
          // N+1 : Valider l'évaluation acceptée par l'agent
          actions.push({
            label: '',
            icon: 'pi pi-check',
            tooltipLabel: 'Valider',
            styleClass: `p-button-success ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n1/evaluation' : '/halfway-campaign/eia/employee/n1/evaluation';

                // Préparer les données avec isSimulated = false et isSubmitted selon le statut
                const rowDataWithValidate = {
                  ...row,
                  isSimulated: false,
                  isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                };

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithValidate));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: {
                    typeSheet: 'normal',
                    status: row.status,
                    isSimulated: row.isSimulated?.toString() || 'false',
                    isSubmitted: row.isSubmitted?.toString() || 'false',
                  }
                });
              } else {
                console.error('ActionResolver - Valider N+1 Accepted - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });
        } else if (currentView === 'n2') {
          // N+2 : Droit de lecture
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;

              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n2/evaluation' : '/halfway-campaign/eia/employee/n2/evaluation';

                // Préparer les données pour la visualisation
                const rowDataWithView = {
                  ...row,
                  isSimulated: false,
                  isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                };

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: {
                    typeSheet: 'normal',
                    isViewOnly: 'true',
                    isSimulated: row.isSimulated?.toString() || 'false',
                    isSubmitted: row.isSubmitted?.toString() || 'false'
                  }
                });
              }
            },
          });
        } else if (currentView === 'my-structure') {
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-success ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/my-structure/evaluation' : '/halfway-campaign/eia/employee/my-structure/evaluation';

                // Préparer les données avec isSimulated = false et isSubmitted selon le statut
                const rowDataWithView = {
                  ...row,
                  isSimulated: false,
                  isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS'
                };

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: {
                    typeSheet: 'normal',
                    status: row.status,
                    isSimulated: row.isSimulated?.toString() || 'false',
                    isSubmitted: row.isSubmitted?.toString() || 'false',
                  }
                });
              } else {
                console.error('ActionResolver - Visualiser My-Structure Accepted - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });

          this.addReassignmentAction(actions, row, context, baseClassValue);
        }
        break;
      case 'validated':
      case Status.VALIDE:
        if (currentView === 'me') {
          // Agent : Consultation uniquement
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/me/view' : '/halfway-campaign/eia/me/view';

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(row));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: { typeSheet: 'normal', status: row.status, isViewOnly: 'true' }
                });
              } else {
                console.error('ActionResolver - Visualiser Agent Validated - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });
        } else if (currentView === 'n1') {
          // N+1 : Consultation uniquement
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n1/evaluation' : '/halfway-campaign/eia/employee/n1/evaluation';

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(row));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: { typeSheet: 'normal', status: row.status, isViewOnly: 'true' }
                });
              } else {
                console.error('ActionResolver - Visualiser N+1 Validated - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });
        } else if (currentView === 'n2') {
          // N+2 : Approuver l'évaluation validée
          actions.push({
            label: '',
            icon: 'pi pi-check-circle',
            tooltipLabel: 'Approuver',
            styleClass: `p-button-success ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n2/evaluation' : '/halfway-campaign/eia/employee/n2/evaluation';

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(row));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: { typeSheet: 'normal', status: row.status, isViewOnly: 'true' }
                });
              } else {
                console.error('ActionResolver - Approuver N+2 - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });
        } else if (currentView === 'my-structure') {
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-success ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/my-structure/evaluation' : '/halfway-campaign/eia/employee/my-structure/evaluation';

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(row));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: { typeSheet: 'normal', status: row.status, isViewOnly: 'true' }
                });
              } else {
                console.error('ActionResolver - Visualiser My-Structure Validated - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });

          this.addReassignmentAction(actions, row, context, baseClassValue);
        }
        break;
      case 'approved':
      case Status.APPROUVE:
        if (currentView === 'me') {
          // Agent : Consultation uniquement
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/me/view' : '/halfway-campaign/eia/me/view';

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(row));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: { typeSheet: 'normal', status: row.status, isViewOnly: 'true' }
                });
              } else {
                console.error('ActionResolver - Visualiser Agent Approved - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });
        } else if (currentView === 'n1') {
          // N+1 : Consultation uniquement
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n1/evaluation' : '/halfway-campaign/eia/employee/n1/evaluation';

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(row));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: { typeSheet: 'normal', status: row.status, isViewOnly: 'true' }
                });
              } else {
                console.error('ActionResolver - Visualiser N+1 Approved - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });
        } else if (currentView === 'n2') {
          // N+2 : Accès en lecture uniquement
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n2/evaluation' : '/halfway-campaign/eia/employee/n2/evaluation';

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(row));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: { typeSheet: 'normal', status: row.status, isViewOnly: 'true' }
                });
              } else {
                console.error('ActionResolver - Visualiser N+2 Approved - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });
        } else if (currentView === 'my-structure') {
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-success ${baseClassValue}`,
            callback: () => {
              // Récupérer l'eiaNumber depuis différentes sources possibles
              const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
              if (eiaNumber) {
                const isFinalCampaign = this.isFinalCampaignContext();
                const basePath = isFinalCampaign ? '/final-campaign/eia/employee/my-structure/evaluation' : '/halfway-campaign/eia/employee/my-structure/evaluation';

                // Stocker les données de la ligne pour les récupérer dans le composant
                localStorage.setItem('selectedEiaRow', JSON.stringify(row));

                this.router.navigate([basePath, eiaNumber], {
                  relativeTo: context?.route,
                  queryParams: { typeSheet: 'normal', status: row.status, isViewOnly: 'true' }
                });
              } else {
                console.error('ActionResolver - Visualiser My-Structure Approved - Aucun eiaNumber trouvé dans la ligne:', row);
              }
            },
          });

          this.addReassignmentAction(actions, row, context, baseClassValue);
        }
        break;
    }

    // Logique pour all-my-collaborators, n1, n2, me : ajouter "Visualiser" en plus des autres actions
    // Vérifier si "Visualiser" n'est pas déjà présent pour éviter les duplications
    const hasVisualizeAction = actions.some(action => action.tooltipLabel === 'Visualiser');
    // Logique spéciale pour all-my-collaborators : ajouter les 3 boutons d'évaluation
    if (currentView === 'all-my-collaborators') {
      const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;

      if (eiaNumber) {
        const isFinalCampaign = this.isFinalCampaignContext();
        const basePath = isFinalCampaign ? '/final-campaign/eia/employee/all-my-collaborators/evaluation' : '/halfway-campaign/eia/employee/all-my-collaborators/evaluation';

        // Bouton Évaluation normale
        actions.push({
          label: '',
          icon: 'pi pi-eye',
          tooltipLabel: 'Fiche évaluation',
          styleClass: `p-button-info ${baseClassValue}`,
          callback: () => {
            const rowDataWithView = {
              ...row,
              isSimulated: false,
              isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS',
              isViewOnly: true
            };

            localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

            this.router.navigate([basePath, eiaNumber], {
              queryParams: {
                typeSheet: 'normal',
                isViewOnly: 'true',
                isSimulated: 'false',
                isSubmitted: rowDataWithView.isSubmitted.toString()
              }
            });
          },
        });

        // Bouton Auto-évaluation
        actions.push({
          label: '',
          icon: 'pi pi-user',
          tooltipLabel: 'Fiche auto-évaluation',
          styleClass: `p-button-success ${baseClassValue}`,
          callback: () => {
            const rowDataWithView = {
              ...row,
              isSimulated: false,
              isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS',
              isViewOnly: true
            };

            localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

            this.router.navigate([basePath, eiaNumber], {
              queryParams: {
                typeSheet: 'submitted',
                isViewOnly: 'true',
                isSimulated: 'false',
                isSubmitted: rowDataWithView.isSubmitted.toString()
              }
            });
          },
        });

        // Bouton Simulation
        actions.push({
          label: '',
          icon: 'pi pi-play',
          tooltipLabel: 'Fiche simulation',
          styleClass: `p-button-warning ${baseClassValue}`,
          callback: () => {
            const rowDataWithView = {
              ...row,
              isSimulated: true,
              isSubmitted: false,
              isViewOnly: true
            };

            localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

            this.router.navigate([basePath, eiaNumber], {
              queryParams: {
                typeSheet: 'simulated',
                isViewOnly: 'true',
                isSimulated: 'true',
                isSubmitted: 'false'
              }
            });
          },
        });
      }
    } else if ((currentView === 'n1' || currentView === 'n2' || currentView === 'me') && !hasVisualizeAction) {
      // Logique pour les autres vues : ajouter "Visualiser" en plus des autres actions
      actions.push({
        label: '',
        icon: 'pi pi-eye',
        tooltipLabel: 'Visualiser',
        styleClass: `p-button-info ${baseClassValue}`,
        callback: () => {
          const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;

          if (eiaNumber) {
            const isFinalCampaign = this.isFinalCampaignContext();
            let basePath: string = '';

            // Construire le chemin selon le contexte
            if (currentView === 'n1') {
              basePath = isFinalCampaign ? '/final-campaign/eia/employee/n1/evaluation' : '/halfway-campaign/eia/employee/n1/evaluation';
            } else if (currentView === 'n2') {
              basePath = isFinalCampaign ? '/final-campaign/eia/employee/n2/evaluation' : '/halfway-campaign/eia/employee/n2/evaluation';
            } else if (currentView === 'me') {
              basePath = isFinalCampaign ? '/final-campaign/eia/me/view' : '/halfway-campaign/eia/me/view';
            }

            if (basePath) {
              const rowDataWithView = {
                ...row,
                isSimulated: false,
                isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS',
                isViewOnly: true
              };

              localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

              this.router.navigate([basePath, eiaNumber], {
                queryParams: {
                  typeSheet: 'normal',
                  isViewOnly: 'true',
                  isSimulated: rowDataWithView.isSimulated.toString(),
                  isSubmitted: rowDataWithView.isSubmitted.toString()
                }
              });
            }
          }
        },
      });

      if (row.isSubmitted) {
        const eiaNumber = row.eiaNumber;
        if (eiaNumber) {
          const isFinalCampaign = this.isFinalCampaignContext();
          const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n1/evaluation' : '/halfway-campaign/eia/employee/n1/evaluation';
          // Bouton Auto-évaluation
          actions.push({
            label: '',
            icon: 'pi pi-user',
            tooltipLabel: 'Fiche auto-évaluation',
            styleClass: `p-button-success ${baseClassValue}`,
            callback: () => {
              const rowDataWithView = {
                ...row,
                isSimulated: false,
                isSubmitted: row.status === 'submitted' || row.status === 'SOUMIS',
                isViewOnly: true
              };

              localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

              this.router.navigate([basePath, eiaNumber], {
                queryParams: {
                  typeSheet: 'submitted',
                  isViewOnly: 'true',
                  isSimulated: 'false',
                  isSubmitted: rowDataWithView.isSubmitted.toString()
                }
              });
            },
          });
        }
      }
      if (row.isSimulated) {
        const eiaNumber = row.eiaNumber;

        if (eiaNumber) {
          const isFinalCampaign = this.isFinalCampaignContext();
          const basePath = isFinalCampaign ? '/final-campaign/eia/employee/n1/evaluation' : '/halfway-campaign/eia/employee/n1/evaluation';
          // Bouton Simulation
          actions.push({
            label: '',
            icon: 'pi pi-play',
            tooltipLabel: 'Fiche simulation',
            styleClass: `p-button-warning ${baseClassValue}`,
            callback: () => {
              const rowDataWithView = {
                ...row,
                isSimulated: true,
                isSubmitted: false,
                isViewOnly: true
              };

              localStorage.setItem('selectedEiaRow', JSON.stringify(rowDataWithView));

              this.router.navigate([basePath, eiaNumber], {
                queryParams: {
                  typeSheet: 'simulated',
                  isViewOnly: 'true',
                  isSimulated: 'true',
                  isSubmitted: 'false'
                }
              });
            },
          });
        }
      }
    }

    return actions;
  }

  getObjectiveActions(row: any, context?: any, isSimulationMode?: boolean): TableActionButton[] {
    console.log('🔍 DEBUG: getObjectiveActions appelée');
    console.log('- Row:', row);
    console.log('- Context:', context);
    console.log('- Has onViewObjective:', !!context?.onViewObjective);
    console.log('- Row status:', row.status);
    console.log('- Current path:', window.location.pathname);
    console.log('- Is N1 API context:', this.isEmployeeN1ApiContext());

    const baseClass = 'p-button-rounded p-button-text table-action-btn mr-2';
    const userRole = this.getUserRole();
    const actions: TableActionButton[] = [];

    const isLoading = context?.loadingObjectiveCode === row.objectiveCode;
    const isLoadingJournal = context?.loadingJournalCode === row.objectiveCode;



    // Vérifier si on est en mode view
    const currentPath = window.location.pathname;
    const isViewMode = currentPath.includes('/view');

    console.log('🔍 DEBUG ActionResolver - Début de la méthode, currentPath:', currentPath);

    // Vérifier si on est sur une page de détails avec le mode "evaluate"
    const isDetailsEvaluatePage = currentPath.includes('/details/') && currentPath.includes('/evaluate');

    if (isDetailsEvaluatePage) {
      // Sur une page de détails en mode evaluate, afficher "Évaluer" et "Visualiser"
      actions.push({
        label: '',
        icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-check',
        tooltipLabel: isLoading ? 'Chargement...' : 'Évaluer',
        styleClass: `p-button-success ${baseClass} p-button-sm mr-10`,
        disabled: isLoading,
        callback: () => context?.onEvaluateObjective?.(row),
      });

      // Les boutons sont déjà ajoutés par les contextes spécifiques

      return actions;
    }

    // Vérifier si on est dans le contexte final-campaign API ou halfway-campaign API
    const isFinalCampaignApi = this.isFinalCampaignApiContext();
    const isHalfwayCampaignApi = this.isHalfwayCampaignApiContext();

    // Vérifier si on est dans le module Suivi des réalisations
    const isMonitoringAchievements = window.location.pathname.includes('/monitoring-achievements');

    if (isMonitoringAchievements) {
      // Vérifier l'onglet actuel dans le module Suivi des réalisations
      const currentTab = context?.tab || 'api';

      if (currentTab === 'structure') {
        // Pour l'onglet "Objectifs entité", afficher seulement l'action "Visualiser"
        actions.push({
          label: '',
          icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-eye',
          tooltipLabel: isLoading ? 'Chargement...' : 'Visualiser',
          styleClass: `p-button-dark ${baseClass} p-button-sm mr-10`,
          disabled: isLoading,
          callback: () => context?.onViewObjective?.(row),
        });
        return actions;
      } else {
        // Pour les autres onglets (Mon API), afficher l'action "Définir les réalisations"
        actions.push({
          label: '',
          icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-chart-line',
          tooltipLabel: isLoading ? 'Chargement...' : 'Définir les réalisations',
          styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
          disabled: isLoading,
          callback: () => context?.onDefineAchievements?.(row),
        });
        return actions;
      }
    }

    // Actions spécifiques pour le contexte final-campaign API ou halfway-campaign API
    if (isFinalCampaignApi || isHalfwayCampaignApi) {

      // Vérifier si on est en mode simulation ou évaluation
      const currentPath = window.location.pathname;
      const isEvaluationMode = currentPath.includes('/evaluate');
      const isSimulationModeFromPath = currentPath.includes('/simulate');

      // Pour final-campaign API ou halfway-campaign API, afficher des actions différentes selon le statut
      const currentTab = context?.tab || 'api';

      // Pour N+2 et all-my-collaborators, toujours afficher "Visualiser" peu importe l'onglet
      if (this.isEmployeeAllCollaboratorsApiContext()) {
        actions.push({
          label: '',
          icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-eye',
          tooltipLabel: isLoading ? 'Chargement...' : 'Visualiser',
          styleClass: `p-button-dark ${baseClass} p-button-sm mr-10`,
          disabled: isLoading,
          callback: () => context?.onViewObjective?.(row),
        });
        return actions;
      }

      // Pour le contexte N2, on continue la logique plus bas pour gérer les différents statuts

      if (currentTab === 'structure') {
        // Pour l'onglet "Objectifs entité", afficher seulement "Visualiser"
        actions.push({
          label: '',
          icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-eye',
          tooltipLabel: isLoading ? 'Chargement...' : 'Visualiser',
          styleClass: `p-button-dark ${baseClass} p-button-sm mr-10`,
          disabled: isLoading,
          callback: () => context?.onViewObjective?.(row),
        });
      } else {
        // Pour l'onglet "Mon API", afficher l'action appropriée selon le mode
        if (currentTab === 'api') {
          // Vérifier le contexte et afficher l'action appropriée
          if (this.isEmployeeMeApiContext()) {
            // Pour /api/employee/me, afficher "Accepter" seulement pour certains statuts
            const status = row.status;
            if (status === 'completed' || status === Status.TERMINE || status === Status.COMPLETE ||
              status === 'submitted' || status === Status.SOUMIS ||
              status === 'reviewed' || status === Status.REVU) {
              actions.push({
                label: '',
                icon: 'pi pi-check',
                tooltipLabel: 'Accepter',
                styleClass: `p-button-success ${baseClass} p-button-sm mr-10`,
                callback: () => context?.openAcceptModal?.(row),
              });
            } else {
              // Pour les autres statuts, afficher "Visualiser"
              actions.push({
                label: '',
                icon: 'pi pi-eye',
                tooltipLabel: 'Visualiser',
                styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
                callback: () => context?.onViewObjective?.(row),
              });
            }
          } else if (this.isEmployeeN1ApiContext()) {

            if (isSimulationModeFromPath) {
              // Pour le mode simulation, afficher "Simuler" et "Visualiser"
              actions.push({
                label: '',
                icon: 'pi pi-chart-line',
                tooltipLabel: 'Simuler',
                styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
                callback: () => context?.onEvaluateObjective?.(row),
              });

              actions.push({
                label: '',
                icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-eye',
                tooltipLabel: isLoading ? 'Chargement...' : 'Visualiser',
                styleClass: `p-button-dark ${baseClass} p-button-sm mr-10`,
                disabled: isLoading,
                callback: () => context?.onViewObjective?.(row),
              });
            } else if (isEvaluationMode) {
              // Pour le mode évaluation, afficher "Évaluer" et "Visualiser"
              actions.push({
                label: '',
                icon: 'pi pi-chart-line',
                tooltipLabel: 'Évaluer',
                styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
                callback: () => context?.onEvaluateObjective?.(row),
              });

              actions.push({
                label: '',
                icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-eye',
                tooltipLabel: isLoading ? 'Chargement...' : 'Visualiser',
                styleClass: `p-button-dark ${baseClass} p-button-sm mr-10`,
                disabled: isLoading,
                callback: () => context?.onViewObjective?.(row),
              });
            } else {
              // Pour /api/employee/n1, gérer les actions selon le statut
              const status = row.status;
              if (status === 'completed' || status === Status.TERMINE || status === Status.COMPLETE) {
                // Visualiser pour complete
                actions.push({
                  label: '',
                  icon: 'pi pi-eye',
                  tooltipLabel: 'Visualiser',
                  styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
                  callback: () => this.navigateToDetails(row, 'view', context),
                });
              } else if (status === 'accepted' || status === Status.ACCEPTE_OBJECTIF) {
                // Valider pour accepted
                actions.push({
                  label: '',
                  icon: 'pi pi-check',
                  tooltipLabel: 'Valider',
                  styleClass: `p-button-success ${baseClass} p-button-sm mr-10`,
                  callback: () => this.navigateToDetails(row, 'validate'),
                });
              } else if (status === 'validated' || status === Status.VALIDE) {
                // Visualiser pour validated
                actions.push({
                  label: '',
                  icon: 'pi pi-eye',
                  tooltipLabel: 'Visualiser',
                  styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
                  callback: () => this.navigateToDetails(row, 'view', context),
                });
              } else {
                // Visualiser par défaut
                actions.push({
                  label: '',
                  icon: 'pi pi-eye',
                  tooltipLabel: 'Visualiser',
                  styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
                  callback: () => this.navigateToDetails(row, 'view', context),
                });
              }
            }
          } else if (this.isEmployeeN2ApiContext()) {
            // Pour /api/employee/n2, afficher l'action appropriée selon le statut
            const status = row.status;
            const apiStatus = row.apiStatus;

            console.log('🔍 N2 Context - Row data:', {
              objectiveCode: row.objectiveCode,
              status: status,
              apiStatus: apiStatus,
              isN2Context: this.isEmployeeN2ApiContext(),
              currentPath: window.location.pathname
            });

            if (status === 'validated' || status === Status.VALIDE || apiStatus === 'validated') {
              // Approuver pour validated
              console.log('✅ Adding Approve button for N2 context');
              actions.push({
                label: '',
                icon: 'pi pi-check-circle',
                tooltipLabel: 'Approuver',
                styleClass: `p-button-success ${baseClass} p-button-sm mr-10`,
                callback: () => this.navigateToDetails(row, 'approve', context),
              });
            }

            // TOUJOURS ajouter les boutons Visualiser et Voir le journal pour N2
            console.log('👁️ Adding View button for N2 context');
            actions.push({
              label: '',
              icon: 'pi pi-eye',
              tooltipLabel: 'Visualiser',
              styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
              disabled: false,
              callback: () => this.navigateToDetails(row, 'view', context),
            });

            // Ajouter le bouton "Voir le journal" pour N2
            console.log('📖 Adding Journal button for N2 context');
            actions.push({
              label: '',
              icon: 'pi pi-book',
              tooltipLabel: 'Voir le journal',
              styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
              disabled: false,
              callback: () => {
                if (context?.onViewJournal) {
                  context.onViewJournal(row);
                } else {
                  console.warn('ActionResolver - onViewJournal non définie pour N2 context');
                }
              },
            });
          } else if (this.isEmployeeAllCollaboratorsApiContext()) {
            // Cette logique est maintenant gérée plus haut dans le code
            // Pour /api/employee/all-my-collaborators, toujours afficher "Visualiser"
            actions.push({
              label: '',
              icon: 'pi pi-eye',
              tooltipLabel: 'Visualiser',
              styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
              disabled: false,
              callback: () => this.navigateToDetails(row, 'view'),
            });
          } else if (row.status === 'completed' || row.status === Status.TERMINE || row.status === Status.COMPLETE) {
            // Pour les autres contextes API avec statut 'complete', afficher "Accepter"
            actions.push({
              label: '',
              icon: 'pi pi-check',
              tooltipLabel: 'Accepter',
              styleClass: `p-button-success ${baseClass} p-button-sm mr-10`,
              callback: () => context?.openAcceptModal?.(row),
            });
          } else {
            // Pour les autres contextes API, afficher "Évaluer" ou "Simuler"
            actions.push({
              label: '',
              icon: 'pi pi-chart-line',
              tooltipLabel: isSimulationMode ? 'Simuler' : 'Évaluer',
              styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
              callback: () => context?.onEvaluateObjective?.(row),
            });

            // Les boutons "Visualiser" et "Journal" sont déjà ajoutés en début de méthode
          }
        } else {
          // Pour les autres onglets, les boutons "Visualiser" et "Journal" sont déjà ajoutés en début de méthode

          // Actions conditionnelles selon le statut pour les campagnes
          // L'action "Modifier" a été retirée car les modifications ne sont pas possibles

          if (row.status === 'fixed' || row.status === 'fixe') {
            actions.push({
              label: '',
              icon: 'pi pi-check',
              tooltipLabel: 'Accepter',
              styleClass: `p-button-success ${baseClass} p-button-sm mr-10`,
              callback: () => context?.onAcceptObjective?.(row),
            });
          }
        }
      }

      return actions;
    }

    // Actions spécifiques pour le contexte API-variations
    if (this.isApiVariationsContext()) {
      console.log('🔍 DEBUG: Contexte API-variations détecté dans getObjectiveActions');
      console.log('- Current path:', window.location.pathname);
      console.log('- Row status:', row.status);
      console.log('- Row apiStatus:', row.apiStatus);
      console.log('- User role:', userRole);

      // Actions communes : Visualiser et Voir le journal (toujours disponibles)
      actions.push({
        label: '',
        icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-eye',
        tooltipLabel: isLoading ? 'Chargement...' : 'Visualiser',
        styleClass: `p-button-dark ${baseClass} p-button-sm mr-10`,
        disabled: isLoading,
        callback: () => context?.onViewObjective?.(row),
      });

      actions.push({
        label: '',
        icon: isLoadingJournal ? 'pi pi-spin pi-spinner' : 'pi pi-book',
        tooltipLabel: isLoadingJournal ? 'Chargement...' : 'Voir le journal',
        styleClass: `p-button-secondary ${baseClass} p-button-sm mr-10`,
        disabled: isLoadingJournal,
        callback: () => context?.onViewJournal?.(row),
      });

      // Actions spécifiques selon le rôle et le statut
      const status = row.status;
      const apiStatus = row.apiStatus;

      if (userRole === 'me') {
        // Agent (me) : Accepter si apiStatus == reviewed
        if (apiStatus === 'reviewed') {
          actions.push({
            label: '',
            icon: 'pi pi-check',
            tooltipLabel: 'Accepter',
            styleClass: `p-button-success ${baseClass} p-button-sm mr-10`,
            callback: () => context?.onAcceptObjective?.(row),
          });
        }
      } else if (userRole === 'n1') {
        // N+1 : Logique selon l'apiStatus

        // Si apiStatus est "fixé", afficher "Faire la revue" (pas "Fixer")
        if (apiStatus === 'fixé' || apiStatus === 'fixed') {
          actions.push({
            label: '',
            icon: 'pi pi-check',
            tooltipLabel: 'Faire la revue',
            styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
            callback: () => context?.onReviewObjective?.(row),
          });
        } else {
          // Pour les autres apiStatus, afficher "Fixer" si le statut le permet
          const canFix = (status === 'initialized' || status === 'initialisé' ||
            status === 'fixed' || status === 'fixé') &&
            apiStatus !== 'revue' && apiStatus !== 'accepté' &&
            apiStatus !== 'validé' && apiStatus !== 'approuvé';

          if (canFix) {
            actions.push({
              label: '',
              icon: 'pi pi-check-circle',
              tooltipLabel: 'Fixer',
              styleClass: `p-button-warning ${baseClass} p-button-sm mr-10`,
              callback: () => {
                // Pour API-variations, toujours naviguer vers le mode fix
                if (context?.route) {
                  const cleanEmployee = { ...row };
                  delete cleanEmployee.actions;
                  this.router.navigate(
                    ['details', row.employeeId, 'fix'],
                    { relativeTo: context?.route, state: { employee: cleanEmployee } }
                  );
                } else {
                  // Fallback si pas de route disponible - utiliser onFixObjective pour forcer le mode fix
                  context?.onFixObjective?.(row);
                }
              },
            });
          }
        }

        // N+1 : Valider si apiStatus == accepted
        if (apiStatus === 'accepted') {
          actions.push({
            label: '',
            icon: 'pi pi-check',
            tooltipLabel: 'Valider',
            styleClass: `p-button-success ${baseClass} p-button-sm mr-10`,
            callback: () => context?.onValidateObjective?.(row),
          });
        }
      } else if (userRole === 'n2' || userRole === 'all-my-collaborators') {
        // N+2 et all-my-collaborators : Approuver si apiStatus == validated
        if (apiStatus === 'validated') {
          actions.push({
            label: '',
            icon: 'pi pi-thumbs-up',
            tooltipLabel: 'Approuver',
            styleClass: `p-button-success ${baseClass} p-button-sm mr-10`,
            callback: () => context?.onApproveObjective?.(row),
          });
        }
      }

      console.log('✅ DEBUG: Actions générées pour API-variations:', actions);
      return actions;
    }

    // En mode view, afficher seulement l'action "Visualiser"
    if (isViewMode) {
      actions.push({
        label: '',
        icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-eye',
        tooltipLabel: 'Visualiser',
        styleClass: `p-button-dark ${baseClass} p-button-sm mr-10`,
        disabled: isLoading,
        callback: () => context?.onViewObjective?.(row),
      });
      return actions;
    }

    // Action de visualisation toujours disponible (pour les autres modules)
    actions.push({
      label: '',
      icon: isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-eye',
      tooltipLabel: 'Visualiser',
      styleClass: `p-button-dark ${baseClass} p-button-sm mr-10`,
      disabled: isLoading,
      callback: () => context?.onViewObjective?.(row),
    });

    // Pour la vue SIR, on n'affiche que l'action de visualisation
    if (userRole === 'sir') {
      return actions;
    }

    // Action journal toujours disponible (sauf pour la vue SIR)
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
      // Pour l'agent (me) : utiliser le status de l'objectif individuel pour les actions
      const status = row.status;

      // Vérifier si on est dans le contexte api-variations/employee/me
      const isApiVariationsEmployeeMe = window.location.pathname.includes('/api-variations/employee/me');
      const currentTab = context?.tab || 'api';

      if (isApiVariationsEmployeeMe && currentTab === 'structure') {
        // Pour l'onglet "Objectifs entité" dans api-variations/employee/me, ne pas ajouter d'actions supplémentaires
        // Les actions sont déjà gérées par getEmployeeMeApiActions
        console.log('🔍 DEBUG ActionResolver - Retour pour api-variations/employee/me structure');
        return actions;
      }

      // Agent peut accepter si l'objectif est revu (pour les autres contextes)
      if (status === Status.REVU) {
        actions.push({
          label: '',
          icon: 'pi pi-thumbs-up',
          tooltipLabel: 'Accepter',
          styleClass: `p-button-success ${baseClass}`,
          callback: () => context?.onAcceptObjective?.(row),
        });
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

            // L'action "Modifier" a été retirée car les modifications ne sont pas possibles
          }
          break;
        case Status.REVU:
          if (userRole === 'n1') {
            // L'action "Modifier" a été retirée car les modifications ne sont pas possibles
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
              callback: () => {
                context?.onValidateObjective?.(row);
              },
            });
          }
          break;
      }
    }

    return actions;
  }

  getObjectiveBulkActions(objectives: any[], context?: any): any[] {
    const userRole = this.getUserRole();

    // Pour la vue SIR, aucune action en masse n'est disponible
    if (userRole === 'sir') {
      return [];
    }

    // Vérifier si on est en mode view (lecture seule)
    const isViewMode = this.isViewMode(context);
    if (isViewMode) {
      console.log('🔍 Mode view détecté - aucune action en masse disponible');
      return [];
    }

    let actions: any[] = [];

    // Détecter si on est sur une page de revue
    const isReviewPage = window.location.pathname.includes('/review');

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

      // Si on est sur une page de revue, afficher les boutons de revue
      if (isReviewPage && userRole === 'n1') {
        actions.push({
          label: 'Revue en masse',
          icon: '',
          styleClass: 'btn btn-primary mr-2',
          action: 'review-all-objectives',
          callback: () => context?.onReviewAllObjectives?.(false), // canClose = false
        });
        actions.push({
          label: 'Revue de l\'API',
          icon: '',
          styleClass: 'btn btn-info',
          action: 'review-api',
          callback: () => context?.onReviewAllObjectives?.(true), // canClose = true
        });
        return actions;
      }

      if (userRole === 'n1') {
        // Vérifier d'abord si c'est une campagne API pour les actions d'évaluation
        const isCampaignApi = this.isCampaignApiContext();

        if (employeeStatus === Status.INITIALISE || employeeStatus === 'INITIALISE' || employeeStatus === Status.SOUMIS || employeeStatus === 'submitted') {
          if (isCampaignApi) {
            // Pour les campagnes API, afficher les actions d'évaluation
            const isPlannedRaw = context?.employee?.isPlanned;
            const isPlanned = isPlannedRaw === true || isPlannedRaw === 'true' || isPlannedRaw === 1;
            const planForDate = context?.employee?.planForDate;
            let planDateReached = false;
            const now = new Date();
            if (isPlanned && planForDate) {
              const planDate = new Date(planForDate.replace(' ', 'T'));
              planDateReached = planDate <= now;
            }

            // Afficher les actions d'évaluation pour les campagnes API
            actions.push({
              label: 'Effectuer l\'évaluation',
              icon: '',
              styleClass: 'btn btn-primary mr-2',
              action: 'evaluate-api',
              callback: () => context?.onEvaluateAllObjectivesWithComment?.(true), // canClose = true
            });
          } else {
            // Pour api-variations, afficher les actions de fix
            actions.push({
              label: 'Fixer tous les objectifs',
              icon: '',
              styleClass: 'btn btn-primary mr-2',
              action: 'fix-all-objectives',
              callback: () => context?.onFixAllObjectives?.(false), // canClose = false
            });
            actions.push({
              label: 'Fixer l\'API',
              icon: '',
              styleClass: 'btn btn-info',
              action: 'fix-api',
              callback: () => context?.onFixAllObjectives?.(true), // canClose = true
            });
          }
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
            // Boutons pour la revue (quand la date n'est pas encore atteinte)
            actions.push({
              label: 'Revue en masse',
              icon: '',
              styleClass: 'btn btn-primary mr-2',
              action: 'review-all-objectives',
              callback: () => context?.onReviewAllObjectives?.(false), // canClose = false
            });
            actions.push({
              label: 'Revue de l\'API',
              icon: '',
              styleClass: 'btn btn-info',
              action: 'review-api',
              callback: () => context?.onReviewAllObjectives?.(true), // canClose = true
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
          actions.push({
            label: 'Valider l\'API',
            icon: '',
            styleClass: 'btn btn-info',
            action: 'validate-api',
            callback: () => context?.onValidateAllObjectivesWithComment?.(true), // canClose = true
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
        actions.push({
          label: 'Approuver l\'API',
          icon: '',
          styleClass: 'btn btn-info',
          action: 'approve-api',
          callback: () => context?.onApproveAllObjectivesWithComment?.(true), // canClose = true
        });
      }
    }
    return actions;
  }

  private getUserRole(): 'n1' | 'n2' | 'me' | 'all-my-collaborators' | 'my-structure' | 'sir' {
    const path = window.location.pathname;
    if (path.includes('/employee/me')) return 'me';
    if (path.includes('/employee/n1')) return 'n1';
    if (path.includes('/employee/n2')) return 'n2';
    if (path.includes('/api-variations/sir-objectives')) return 'sir';
    if (path.includes('/employee/all-my-collaborators')) return 'all-my-collaborators';
    if (path.includes('/employee/my-structure')) return 'my-structure';
    return 'n1'; // fallback
  }

  private isEIAContext(): boolean {
    const path = window.location.pathname;
    return path.includes('/halfway-campaign/eia/') || path.includes('/final-campaign/eia/');
  }

  private isFinalCampaignApiContext(): boolean {
    const path = window.location.pathname;
    return path.includes('/final-campaign/api/');
  }

  private isHalfwayCampaignApiContext(): boolean {
    const path = window.location.pathname;
    return path.includes('/halfway-campaign/api/');
  }

  private isApiVariationsContext(): boolean {
    const path = window.location.pathname;
    return path.includes('/api-variations/');
  }

  private isCampaignApiContext(): boolean {
    return this.isFinalCampaignApiContext() || this.isHalfwayCampaignApiContext();
  }

  private isEmployeeMeApiContext(): boolean {
    const path = window.location.pathname;
    return path.includes('/api/employee/me');
  }

  private isEmployeeN1ApiContext(): boolean {
    const path = window.location.pathname;
    return path.includes('/api/employee/n1');
  }

  private isEmployeeN2ApiContext(): boolean {
    const path = window.location.pathname;
    return path.includes('/api/employee/n2') || path.includes('/employee/n2');
  }

  private isEmployeeAllCollaboratorsApiContext(): boolean {
    const path = window.location.pathname;
    return path.includes('/api/employee/all-my-collaborators');
  }

  private navigateToDetails(row: any, action: string, context?: any): void {
    console.info('navigateToDetails called with action:', action);
    console.log('- Context:', context);
    console.log('- Has onViewObjective:', !!context?.onViewObjective);

    if (row && row.objectiveCode) {
      // Si l'action est 'validate', ouvrir le modal d'évaluation avec champs désactivés
      if (action === 'validate') {
        this.openEvaluationModalForValidation(row);
        return;
      }

      // Si l'action est 'approve', ouvrir le modal d'approbation
      if (action === 'approve') {
        this.openApprovalModal(row);
        return;
      }

      // Pour l'action 'view', utiliser le callback du contexte si disponible
      if (action === 'view' && context?.onViewObjective) {
        console.log('✅ Utilisation du callback modal dans navigateToDetails');
        context.onViewObjective(row);
        return;
      }

      // Pour les autres actions, utiliser la navigation classique
      const currentPath = window.location.pathname;
      const basePath = currentPath.replace(/\/api\/employee\/(n1|n2|all-my-collaborators)$/, '');
      const userType = this.getCurrentUserType();

      // Utiliser l'ID de l'employé depuis la ligne de données ou depuis le contexte
      const employeeId = row.employeeId || row.employee?.employeeId || this.getEmployeeIdFromContext();

      if (employeeId) {
        const targetPath = `${basePath}/api/employee/${userType}/details/${employeeId}/${action}`;
        console.log('⚠️ Fallback: navigation classique dans navigateToDetails');
        this.router.navigate([targetPath]);
      } else {
        console.warn('Employee ID not found for navigation');
      }
    }
  }

  private openEvaluationModalForValidation(row: any): void {
    console.info('Opening evaluation modal for validation with row:', row);

    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });

    // Configurer le modal pour la validation avec champs désactivés
    modalRef.componentInstance.mode = 'validate'; // Utiliser le mode 'validate' pour la validation
    modalRef.componentInstance.actionTitle = `Validation de l'objectif - ${row.objectiveCode}`;
    modalRef.componentInstance.objective = row;
    modalRef.componentInstance.employee = row.employee;
    modalRef.componentInstance.context = 'evaluation'; // Contexte évaluation pour la désactivation des champs

    // Écouter l'événement de rafraîchissement
    modalRef.componentInstance.refreshList.subscribe(() => {
      this.tableRefreshService.triggerRefresh();
    });

    // Gérer le résultat du modal
    modalRef.result.then((result: any) => {
      if (result) {
        // Le rafraîchissement sera géré par l'événement refreshList
      }
    }).catch((error) => {
    });
  }

  private openApprovalModal(row: any): void {
    console.info('Opening approval modal with row:', row);

    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });

    // Configurer le modal pour l'approbation
    modalRef.componentInstance.mode = 'approve'; // Utiliser le mode 'approve' pour l'approbation
    modalRef.componentInstance.actionTitle = `Approbation de l'objectif - ${row.objectiveCode}`;
    modalRef.componentInstance.objective = row;
    modalRef.componentInstance.employee = row.employee;
    modalRef.componentInstance.context = 'evaluation'; // Contexte évaluation pour l'approbation

    // Écouter l'événement de rafraîchissement
    modalRef.componentInstance.refreshList.subscribe(() => {
      this.tableRefreshService.triggerRefresh();
    });

    // Gérer le résultat du modal
    modalRef.result.then((result: any) => {
      if (result) {
        // Le rafraîchissement sera géré par l'événement refreshList
      }
    }).catch((error) => {
    });
  }

  private getEmployeeIdFromContext(): string | null {
    // Essayer de récupérer l'ID de l'employé depuis le localStorage ou d'autres sources
    const employeeData = localStorage.getItem('employee');
    if (employeeData) {
      try {
        const employee = JSON.parse(employeeData);
        return employee.employeeId || employee.id;
      } catch (e) {
        console.warn('Error parsing employee data from localStorage');
      }
    }
    return null;
  }

  private getCurrentUserType(): string {
    const path = window.location.pathname;
    if (path.includes('/api/employee/n1')) {
      return 'n1';
    } else if (path.includes('/api/employee/n2')) {
      return 'n2';
    } else if (path.includes('/api/employee/all-my-collaborators')) {
      return 'all-my-collaborators';
    }
    return 'n1'; // fallback
  }

  private isFinalCampaignContext(): boolean {
    const path = window.location.pathname;
    return path.includes('/final-campaign/eia/');
  }

  private getCampaignApiActions(
    row: any,
    currentView: 'n1' | 'n2' | 'all-my-collaborators' | 'my-structure' | 'me',
    context?: any,
    baseActions?: TableActionButton[],
    baseClass?: string
  ): TableActionButton[] {
    console.log('🔍 DEBUG: getCampaignApiActions appelée');
    console.log('- Row:', row);
    console.log('- CurrentView:', currentView);
    console.log('- Context:', context);
    console.log('- Has onViewObjective:', !!context?.onViewObjective);
    const statut = row.status;
    const actions: TableActionButton[] = baseActions || [];
    const baseClassValue = baseClass || 'p-button-rounded p-button-text table-action-btn mr-2';
    // Logique spéciale pour les endpoints /api/employee/me
    if (this.isEmployeeMeApiContext()) {
      return this.getEmployeeMeApiActions(row, currentView, context, actions, baseClassValue);
    }

    switch (statut) {
      case 'initialized':
      case Status.INITIALISE:
        if (currentView === 'n1') {
          // N+1 : Peut planifier et évaluer selon la date de planification
          const isPlanned = row.isPlanned;
          const planForDate = row.planForDate;
          const now = new Date();
          let planDateReached = false;

          if (isPlanned && planForDate) {
            const planDate = new Date(planForDate.replace(' ', 'T'));
            planDateReached = planDate <= now;

          }

          //  Toujours possible de planifier
          actions.push({
            label: '',
            icon: 'pi pi-calendar',
            tooltipLabel: planForDate ? 'Réplanifier' : 'Planifier',
            styleClass: `p-button-warning ${baseClassValue}`,
            callback: () => context?.openPlanification?.(row),
          });

          if (isPlanned && planDateReached) {
            // Date atteinte : Évaluer
            actions.push({
              label: '',
              icon: 'pi pi-check',
              tooltipLabel: 'Évaluer',
              styleClass: `p-button-success ${baseClassValue}`,
              callback: () => {
                if (row) {
                  localStorage.setItem('employee', JSON.stringify(row));
                }
                if (context?.route) {
                  // Créer un objet propre sans les fonctions pour éviter DataCloneError
                  const cleanEmployee = { ...row };
                  delete cleanEmployee.actions; // Supprimer les actions qui contiennent des fonctions
                  this.router.navigate(
                    ['details', row.employeeId, 'evaluate'],
                    { relativeTo: context.route, state: { employee: cleanEmployee } }
                  );
                }
              },
            });
          } else if (isPlanned && planForDate && !planDateReached) {
            // Date pas encore atteinte : Simuler
            actions.push({
              label: '',
              icon: 'pi pi-play',
              tooltipLabel: 'Simuler',
              styleClass: `p-button-info ${baseClassValue}`,
              callback: () => {
                if (row) {
                  localStorage.setItem('employee', JSON.stringify(row));
                }
                if (context?.route) {
                  // Créer un objet propre sans les fonctions pour éviter DataCloneError
                  const cleanEmployee = { ...row };
                  delete cleanEmployee.actions; // Supprimer les actions qui contiennent des fonctions
                  this.router.navigate(
                    ['details', row.employeeId, 'simulate'],
                    { relativeTo: context.route, state: { employee: cleanEmployee } }
                  );
                }
              },
            });
          }
        }
        break;

      case 'submitted':
      case Status.SOUMIS:
        if (currentView === 'n1') {
          // N+1 : Peut planifier et évaluer selon la date de planification
          const isPlanned = row.isPlanned;
          const planForDate = row.planForDate;
          const now = new Date();
          let planDateReached = false;

          if (isPlanned && planForDate) {
            const planDate = new Date(planForDate.replace(' ', 'T'));
            planDateReached = planDate <= now;

          }

          // Toujours possible de planifier
          actions.push({
            label: '',
            icon: 'pi pi-calendar',
            tooltipLabel: planForDate ? 'Réplanifier' : 'Planifier',
            styleClass: `p-button-warning ${baseClassValue}`,
            callback: () => context?.openPlanification?.(row),
          });

          if (isPlanned && planDateReached) {
            // Date atteinte : Évaluer
            actions.push({
              label: '',
              icon: 'pi pi-check',
              tooltipLabel: 'Évaluer',
              styleClass: `p-button-success ${baseClassValue}`,
              callback: () => {
                if (row) {
                  localStorage.setItem('employee', JSON.stringify(row));
                }
                if (context?.route) {
                  // Créer un objet propre sans les fonctions pour éviter DataCloneError
                  const cleanEmployee = { ...row };
                  delete cleanEmployee.actions; // Supprimer les actions qui contiennent des fonctions
                  this.router.navigate(
                    ['details', row.employeeId, 'evaluate'],
                    { relativeTo: context.route, state: { employee: cleanEmployee } }
                  );
                }
              },
            });
          } else if (isPlanned && planForDate && !planDateReached) {
            // Date pas encore atteinte : Simuler
            actions.push({
              label: '',
              icon: 'pi pi-play',
              tooltipLabel: 'Simuler',
              styleClass: `p-button-info ${baseClassValue}`,
              callback: () => {
                if (row) {
                  localStorage.setItem('employee', JSON.stringify(row));
                }
                if (context?.route) {
                  // Créer un objet propre sans les fonctions pour éviter DataCloneError
                  const cleanEmployee = { ...row };
                  delete cleanEmployee.actions; // Supprimer les actions qui contiennent des fonctions
                  this.router.navigate(
                    ['details', row.employeeId, 'simulate'],
                    { relativeTo: context.route, state: { employee: cleanEmployee } }
                  );
                }
              },
            });
          }
        }
        break;

      case 'completed':
      case Status.TERMINE:
        if (currentView === 'n1') {
          // N+1 : Consultation uniquement
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              // Pour les campagnes, utiliser la méthode onViewObjective du composant
              if (context?.onViewObjective) {
                context.onViewObjective(row);
              } else {
                // Fallback pour les autres contextes - navigation absolue
                if (row) {
                  localStorage.setItem('employee', JSON.stringify(row));
                }
                // Navigation absolue pour éviter la duplication d'URL
                const currentPath = window.location.pathname;
                const basePath = currentPath.replace(/\/api\/employee\/(n1|n2|all-my-collaborators)$/, '');
                const userType = this.getCurrentUserType();
                const targetPath = `${basePath}/api/employee/${userType}/details/${row.employeeId}/view`;
                this.router.navigate([targetPath], { relativeTo: context?.route });
              }
            },
          });
        }
        break;

      case 'accepted':
      case Status.ACCEPTE_OBJECTIF:
        if (currentView === 'n1') {
          // N+1 : Valider l'évaluation acceptée par l'agent
          actions.push({
            label: '',
            icon: 'pi pi-check',
            tooltipLabel: 'Valider',
            styleClass: `p-button-success ${baseClassValue}`,
            callback: () => {
              if (row) {
                localStorage.setItem('employee', JSON.stringify(row));
              }
              if (context?.route) {
                // Créer un objet propre sans les fonctions pour éviter DataCloneError
                const cleanEmployee = { ...row };
                delete cleanEmployee.actions; // Supprimer les actions qui contiennent des fonctions
                this.router.navigate(
                  ['details', row.employeeId, 'validate'],
                  { relativeTo: context?.route, state: { employee: cleanEmployee } }
                );
              }
            },
          });
        }
        break;

      case 'validated':
      case Status.VALIDE:
        if (currentView === 'n2') {
          // N+2 : Approuver l'évaluation validée
          actions.push({
            label: '',
            icon: 'pi pi-check-circle',
            tooltipLabel: 'Approuver',
            styleClass: `p-button-success ${baseClassValue}`,
            callback: () => {
              if (row) {
                localStorage.setItem('employee', JSON.stringify(row));
              }
              if (context?.route) {
                // Créer un objet propre sans les fonctions pour éviter DataCloneError
                const cleanEmployee = { ...row };
                delete cleanEmployee.actions; // Supprimer les actions qui contiennent des fonctions
                this.router.navigate(
                  ['details', row.employeeId, 'approve'],
                  { relativeTo: context.route, state: { employee: cleanEmployee } }
                );
              }
            },
          });
        }
        if (currentView === 'n1') {
          // N+1 : Consultation uniquement
          actions.push({
            label: '',
            icon: 'pi pi-eye',
            tooltipLabel: 'Visualiser',
            styleClass: `p-button-info ${baseClassValue}`,
            callback: () => {
              // Pour les campagnes, utiliser la méthode onViewObjective du composant
              if (context?.onViewObjective) {
                context.onViewObjective(row);
              } else {
                // Fallback pour les autres contextes - navigation absolue
                if (row) {
                  localStorage.setItem('employee', JSON.stringify(row));
                }
                // Navigation absolue pour éviter la duplication d'URL
                const currentPath = window.location.pathname;
                const basePath = currentPath.replace(/\/api\/employee\/(n1|n2|all-my-collaborators)$/, '');
                const userType = this.getCurrentUserType();
                const targetPath = `${basePath}/api/employee/${userType}/details/${row.employeeId}/view`;
                this.router.navigate([targetPath], { relativeTo: context?.route });
              }
            },
          });
        }
        break;

      case 'approved':
      case Status.APPROUVE:
        // Consultation uniquement pour tous les rôles
        actions.push({
          label: '',
          icon: 'pi pi-eye',
          tooltipLabel: 'Visualiser',
          styleClass: `p-button-info ${baseClassValue}`,
          callback: () => {
            if (row) {
              localStorage.setItem('employee', JSON.stringify(row));
            }
            if (context?.route) {
              // Créer un objet propre sans les fonctions pour éviter DataCloneError
              const cleanEmployee = { ...row };
              delete cleanEmployee.actions; // Supprimer les actions qui contiennent des fonctions
              this.router.navigate(
                ['details', row.employeeId, 'evaluate'],
                { relativeTo: context.route, state: { employee: cleanEmployee } }
              );
            }
          },
        });
        break;
    }

    // Logique pour all-my-collaborators, n1, n2 : ajouter "Visualiser" seulement si pas déjà ajouté
    if (currentView === 'all-my-collaborators') {
      const apiNumber = row.apiEvalNumber;

      if (apiNumber) {
        const isFinalCampaign = this.isFinalCampaignContext();
        const basePath = isFinalCampaign ? '/final-campaign/eia/employee/all-my-collaborators/evaluation' : '/halfway-campaign/eia/employee/all-my-collaborators/evaluation';

        // Bouton Évaluation normale
        actions.push({
          label: '',
          icon: 'pi pi-eye',
          tooltipLabel: 'Fiche évaluation',
          styleClass: `p-button-info ${baseClassValue}`,
          callback: () => {
            if (row) {
              localStorage.setItem('employee', JSON.stringify(row));
            }
            // Utiliser le callback du contexte pour ouvrir un modal au lieu de rediriger
            console.log('🔍 DEBUG: Action "Visualiser" (Campaign API) appelée');
            console.log('- Context:', context);
            console.log('- Has onViewObjective:', !!context?.onViewObjective);
            console.log('- Row:', row);

            if (context?.onViewObjective) {
              console.log('✅ Utilisation du callback modal (Campaign API)');
              context.onViewObjective(row);
            } else if (context?.route) {
              console.log('⚠️ Fallback: redirection car callback non disponible (Campaign API)');
              // Fallback: redirection si le callback n'est pas disponible
              const cleanEmployee = { ...row };
              delete cleanEmployee.actions;
              this.router.navigate(
                ['details', row.employeeId, 'view'],
                { relativeTo: context.route, state: { employee: cleanEmployee } }
              );
            } else {
              console.log('❌ Aucun callback ni route disponible (Campaign API)');
            }
          },
        });

        // Bouton Auto-évaluation
        actions.push({
          label: '',
          icon: 'pi pi-user',
          tooltipLabel: 'Fiche auto-évaluation',
          styleClass: `p-button-success ${baseClassValue}`,
          callback: () => {
            if (row) {
              localStorage.setItem('employee', JSON.stringify(row));
            }
            // Utiliser le callback du contexte pour ouvrir un modal au lieu de rediriger
            console.log('🔍 DEBUG: Action "Visualiser" (Campaign API) appelée');
            console.log('- Context:', context);
            console.log('- Has onViewObjective:', !!context?.onViewObjective);
            console.log('- Row:', row);

            if (context?.onViewObjective) {
              console.log('✅ Utilisation du callback modal (Campaign API)');
              context.onViewObjective(row);
            } else if (context?.route) {
              console.log('⚠️ Fallback: redirection car callback non disponible (Campaign API)');
              // Fallback: redirection si le callback n'est pas disponible
              const cleanEmployee = { ...row };
              delete cleanEmployee.actions;
              this.router.navigate(
                ['details', row.employeeId, 'auto-evaluation'],
                { relativeTo: context.route, state: { employee: cleanEmployee } }
              );
            } else {
              console.log('❌ Aucun callback ni route disponible (Campaign API)');
            }
          },
        });

        // Bouton Simulation
        actions.push({
          label: '',
          icon: 'pi pi-play',
          tooltipLabel: 'Fiche simulation',
          styleClass: `p-button-warning ${baseClassValue}`,
          callback: () => {
            if (row) {
              localStorage.setItem('employee', JSON.stringify(row));
            }
            // Utiliser le callback du contexte pour ouvrir un modal au lieu de rediriger
            console.log('🔍 DEBUG: Action "Visualiser" (Campaign API) appelée');
            console.log('- Context:', context);
            console.log('- Has onViewObjective:', !!context?.onViewObjective);
            console.log('- Row:', row);

            if (context?.onViewObjective) {
              console.log('✅ Utilisation du callback modal (Campaign API)');
              context.onViewObjective(row);
            } else if (context?.route) {
              console.log('⚠️ Fallback: redirection car callback non disponible (Campaign API)');
              // Fallback: redirection si le callback n'est pas disponible
              const cleanEmployee = { ...row };
              delete cleanEmployee.actions;
              this.router.navigate(
                ['details', row.employeeId, 'simulate'],
                { relativeTo: context.route, state: { employee: cleanEmployee } }
              );
            } else {
              console.log('❌ Aucun callback ni route disponible (Campaign API)');
            }
          },
        });
      }
    } else if (currentView === 'n1' || currentView === 'n2') {
      // Vérifier si une action "Visualiser" existe déjà
      const hasVisualiserAction = actions.some(action => action.tooltipLabel === 'Visualiser');

      if (!hasVisualiserAction) {
        // Ajouter "Visualiser" seulement si pas déjà présent
        actions.push({
          label: '',
          icon: 'pi pi-eye',
          tooltipLabel: 'Visualiser',
          styleClass: `p-button-info ${baseClassValue}`,
          callback: () => {
            if (row) {
              localStorage.setItem('employee', JSON.stringify(row));
            }
            // Utiliser le callback du contexte pour ouvrir un modal au lieu de rediriger
            console.log('🔍 DEBUG: Action "Visualiser" (Campaign API) appelée');
            console.log('- Context:', context);
            console.log('- Has onViewObjective:', !!context?.onViewObjective);
            console.log('- Row:', row);

            if (context?.onViewObjective) {
              console.log('✅ Utilisation du callback modal (Campaign API)');
              context.onViewObjective(row);
            } else if (context?.route) {
              console.log('⚠️ Fallback: redirection car callback non disponible (Campaign API)');
              // Fallback: redirection si le callback n'est pas disponible
              const cleanEmployee = { ...row };
              delete cleanEmployee.actions;
              this.router.navigate(
                ['details', row.employeeId, 'view'],
                { relativeTo: context.route, state: { employee: cleanEmployee } }
              );
            } else {
              console.log('❌ Aucun callback ni route disponible (Campaign API)');
            }
          },
        });
      }

      if (row.isSubmitted) {
        // Bouton Auto-évaluation
        actions.push({
          label: '',
          icon: 'pi pi-user',
          tooltipLabel: 'Fiche auto-évaluation',
          styleClass: `p-button-success ${baseClassValue}`,
          callback: () => {
            if (row) {
              localStorage.setItem('employee', JSON.stringify(row));
            }
            // Utiliser le callback du contexte pour ouvrir un modal au lieu de rediriger
            console.log('🔍 DEBUG: Action "Visualiser" (Campaign API) appelée');
            console.log('- Context:', context);
            console.log('- Has onViewObjective:', !!context?.onViewObjective);
            console.log('- Row:', row);

            if (context?.onViewObjective) {
              console.log('✅ Utilisation du callback modal (Campaign API)');
              context.onViewObjective(row);
            } else if (context?.route) {
              console.log('⚠️ Fallback: redirection car callback non disponible (Campaign API)');
              // Fallback: redirection si le callback n'est pas disponible
              const cleanEmployee = { ...row };
              delete cleanEmployee.actions;
              this.router.navigate(
                ['details', row.employeeId, 'auto-evaluation'],
                { relativeTo: context.route, state: { employee: cleanEmployee } }
              );
            } else {
              console.log('❌ Aucun callback ni route disponible (Campaign API)');
            }
          },
        });

        // Bouton Simulation
        actions.push({
          label: '',
          icon: 'pi pi-play',
          tooltipLabel: 'Fiche simulation',
          styleClass: `p-button-warning ${baseClassValue}`,
          callback: () => {
            if (row) {
              localStorage.setItem('employee', JSON.stringify(row));
            }
            // Utiliser le callback du contexte pour ouvrir un modal au lieu de rediriger
            console.log('🔍 DEBUG: Action "Visualiser" (Campaign API) appelée');
            console.log('- Context:', context);
            console.log('- Has onViewObjective:', !!context?.onViewObjective);
            console.log('- Row:', row);

            if (context?.onViewObjective) {
              console.log('✅ Utilisation du callback modal (Campaign API)');
              context.onViewObjective(row);
            } else if (context?.route) {
              console.log('⚠️ Fallback: redirection car callback non disponible (Campaign API)');
              // Fallback: redirection si le callback n'est pas disponible
              const cleanEmployee = { ...row };
              delete cleanEmployee.actions;
              this.router.navigate(
                ['details', row.employeeId, 'simulate'],
                { relativeTo: context.route, state: { employee: cleanEmployee } }
              );
            } else {
              console.log('❌ Aucun callback ni route disponible (Campaign API)');
            }
          },
        });
      }

      if (row.isSimulated) {

        // Bouton Simulation
        actions.push({
          label: '',
          icon: 'pi pi-play',
          tooltipLabel: 'Fiche simulation',
          styleClass: `p-button-warning ${baseClassValue}`,
          callback: () => {
            if (row) {
              localStorage.setItem('employee', JSON.stringify(row));
            }
            // Utiliser le callback du contexte pour ouvrir un modal au lieu de rediriger
            console.log('🔍 DEBUG: Action "Visualiser" (Campaign API) appelée');
            console.log('- Context:', context);
            console.log('- Has onViewObjective:', !!context?.onViewObjective);
            console.log('- Row:', row);

            if (context?.onViewObjective) {
              console.log('✅ Utilisation du callback modal (Campaign API)');
              context.onViewObjective(row);
            } else if (context?.route) {
              console.log('⚠️ Fallback: redirection car callback non disponible (Campaign API)');
              // Fallback: redirection si le callback n'est pas disponible
              const cleanEmployee = { ...row };
              delete cleanEmployee.actions;
              this.router.navigate(
                ['details', row.employeeId, 'simulate'],
                { relativeTo: context.route, state: { employee: cleanEmployee } }
              );
            } else {
              console.log('❌ Aucun callback ni route disponible (Campaign API)');
            }
          },
        });
      }
    }

    // Gérer my-structure pour les contextes de campagne API
    if (currentView === 'my-structure') {
      console.log('✅ DEBUG: Ajout des actions pour my-structure (Campaign API)');

      // Ajouter l'action Réaffecter
      this.addReassignmentActionApi(actions, row, context, baseClassValue);

      // Ajouter l'action Visualiser
      actions.push({
        label: '',
        icon: 'pi pi-eye',
        tooltipLabel: 'Visualiser',
        styleClass: `p-button-info ${baseClassValue}`,
        disabled: false,
        callback: () => {
          if (row) {
            localStorage.setItem('employee', JSON.stringify(row));
          }
          console.log('🔍 DEBUG: Action "Visualiser" (Campaign API) appelée');

          if (context?.onViewObjective) {
            context.onViewObjective(row);
          } else if (context?.route) {
            const cleanEmployee = { ...row };
            delete cleanEmployee.actions;
            this.router.navigate(
              ['details', row.employeeId, 'view'],
              { relativeTo: context?.route, state: { employee: cleanEmployee } }
            );
          } else {
            console.log('❌ Aucun callback ni route disponible (Campaign API)');
          }
        },
      });
    }

    return actions;
  }

  private getEmployeeMeApiActions(
    row: any,
    currentView: 'n1' | 'n2' | 'all-my-collaborators' | 'my-structure' | 'me',
    context?: any,
    baseActions?: TableActionButton[],
    baseClass?: string
  ): TableActionButton[] {
    const statut = row.status;
    const actions: TableActionButton[] = baseActions || [];
    const baseClassValue = baseClass || 'p-button-rounded p-button-text table-action-btn mr-2';
    // Vérifier l'onglet actuel
    const currentTab = context?.tab || 'api';

    if (currentTab === 'structure') {
      // Pour l'onglet "Objectifs entité", afficher seulement "Visualiser" et "Voir le journal"
      actions.push({
        label: '',
        icon: 'pi pi-eye',
        tooltipLabel: 'Visualiser',
        styleClass: `p-button-info ${baseClassValue}`,
        callback: () => {
          if (context?.onViewObjective) {
            context.onViewObjective(row);
          }
        },
      });

      actions.push({
        label: '',
        icon: 'pi pi-book',
        tooltipLabel: 'Voir le journal',
        styleClass: `p-button-secondary ${baseClassValue}`,
        callback: () => {
          if (context?.onViewJournal) {
            context.onViewJournal(row);
          }
        },
      });

      return actions;
    }

    // Pour l'onglet "Mon API", utiliser la logique existante
    switch (statut) {
      case 'initialized':
      case Status.INITIALISE:
      case 'submitted':
      case Status.SOUMIS:
        // Afficher le bouton "Accepter" pour ces statuts
        actions.push({
          label: '',
          icon: 'pi pi-check',
          tooltipLabel: 'Accepter',
          styleClass: `p-button-success ${baseClassValue}`,
          callback: () => {
            if (context?.openAcceptModal) {
              context.openAcceptModal(row);
            }
          },
        });
        break;

      case 'completed':
      case Status.TERMINE:
      case 'accepted':
      case Status.ACCEPTE_OBJECTIF:
      case 'validated':
      case Status.VALIDE:
      case 'approved':
      case Status.APPROUVE:
        // Pour les autres statuts, afficher "Visualiser"
        actions.push({
          label: '',
          icon: 'pi pi-eye',
          tooltipLabel: 'Visualiser',
          styleClass: `p-button-info ${baseClassValue}`,
          callback: () => {
            if (context?.openAcceptModal) {
              context.openAcceptModal(row);
            }
          },
        });
        break;
    }

    // Ajouter les boutons Visualiser et Journal s'ils ne sont pas déjà présents
    const hasViewButton = actions.some(action =>
      action.tooltipLabel === 'Visualiser' || action.tooltipLabel === 'Chargement...'
    );

    const hasJournalButton = actions.some(action =>
      (action.tooltipLabel === 'Voir le journal' || action.tooltipLabel === 'Journal' || action.tooltipLabel === 'Chargement...') &&
      (action.icon === 'pi pi-book' || action.icon === 'pi pi-spin pi-spinner')
    );

    // Debug logs
    console.log('🔍 DEBUG ActionResolver - Actions actuelles:', actions.map(a => ({ tooltip: a.tooltipLabel, icon: a.icon })));
    console.log('🔍 DEBUG ActionResolver - hasViewButton:', hasViewButton);
    console.log('🔍 DEBUG ActionResolver - hasJournalButton:', hasJournalButton);
    console.log('🔍 DEBUG ActionResolver - context.onViewJournal:', !!context?.onViewJournal);

    if (!hasViewButton && context?.onViewObjective) {
      const isLoadingView = context?.loadingObjectiveCode === row.objectiveCode;
      actions.push({
        label: '',
        icon: isLoadingView ? 'pi pi-spin pi-spinner' : 'pi pi-eye',
        tooltipLabel: isLoadingView ? 'Chargement...' : 'Visualiser',
        styleClass: `p-button-dark ${baseClass} p-button-sm mr-10`,
        disabled: isLoadingView,
        callback: () => context?.onViewObjective?.(row),
      });
    }

    if (!hasJournalButton) {
      const isLoadingJournalView = context?.loadingJournalCode === row.objectiveCode;
      actions.push({
        label: '',
        icon: isLoadingJournalView ? 'pi pi-spin pi-spinner' : 'pi pi-book',
        tooltipLabel: isLoadingJournalView ? 'Chargement...' : 'Voir le journal',
        styleClass: `p-button-info ${baseClass} p-button-sm mr-10`,
        disabled: isLoadingJournalView,
        callback: () => {
          if (context?.onViewJournal) {
            context.onViewJournal(row);
          } else {
            console.warn('ActionResolver - onViewJournal non définie pour la ligne:', row);
          }
        },
      });
    }

    console.log('🔍 DEBUG ActionResolver - Atteint la fin de la méthode, actions count:', actions.length);
    console.log('🔍 DEBUG ActionResolver - Actions finales:', actions.map(a => ({ tooltip: a.tooltipLabel, icon: a.icon })));
    return actions;
  }

  private addReassignmentAction(actions: TableActionButton[], row: any, context: any, baseClassValue: string): void {
    if (this.getUserRole() === 'my-structure') {
      actions.push({
        label: '',
        icon: 'pi pi-users',
        tooltipLabel: 'Réaffecter',
        styleClass: `p-button-info ${baseClassValue}`,
        callback: () => {
          const eiaNumber = row.eiaNumber || row.campaign?.eiaNumber || row.agent?.eiaNumber;
          if (eiaNumber) {
            context?.openReassignmentModal?.(eiaNumber);
          } else {
            console.error('ActionResolver - Réaffecter - Aucun eiaNumber trouvé dans la ligne:', row);
          }
        },
      });
    }
  }

  private addReassignmentActionApi(actions: TableActionButton[], row: any, context: any, baseClassValue: string): void {
    if (this.getUserRole() === 'my-structure') {
      actions.push({
        label: '',
        icon: 'pi pi-users',
        tooltipLabel: 'Réaffecter',
        styleClass: `p-button-info ${baseClassValue}`,
        callback: () => {
          const employeeId = row.employeeId || row.id;
          if (employeeId) {
            context?.openReassignmentModalApi?.(employeeId);
          } else {
            console.error('ActionResolver - Réaffecter API - Aucun employeeId trouvé dans la ligne:', row);
          }
        },
      });
    }
  }

  // Méthode helper pour construire le chemin relatif au contexte actuel
  private buildRelativePath(context: any, action: string, id?: string): string {
    // Utiliser l'URL actuelle du router
    const currentUrl = this.router.url;

    // Pour les actions "view", utiliser les routes d'évaluation existantes
    if (action === 'view') {
      if (id) {
        return `evaluation/${id}`;
      }
      return 'evaluation';
    }

    if (id) {
      return `${action}/${id}`;
    }

    return action;
  }

  private isViewMode(context?: any): boolean {
    // Vérifier les paramètres d'URL pour le mode view
    const urlParams = new URLSearchParams(window.location.search);
    const isViewOnly = urlParams.get('isViewOnly') === 'true' || urlParams.get('viewOnly') === 'true';

    // Vérifier le contexte pour le mode view
    const contextViewMode = context?.isViewMode || context?.viewMode || context?.isViewOnly;

    // Vérifier si l'URL contient des patterns de view
    const currentPath = window.location.pathname;
    const isViewPath = currentPath.includes('/view') || (currentPath.includes('/details/') && currentPath.includes('/view'));

    console.log('🔍 Détection mode view:', {
      isViewOnly,
      contextViewMode,
      isViewPath,
      currentPath,
      searchParams: window.location.search
    });

    return isViewOnly || contextViewMode || isViewPath;
  }
}
