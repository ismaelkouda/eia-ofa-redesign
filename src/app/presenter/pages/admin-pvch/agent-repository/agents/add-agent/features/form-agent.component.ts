import { Component, ElementRef, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { AgentsService } from '../../services/agents.service';
import { NotificationService } from '@core/services/notification.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';

interface DropdownOption {
    name: string;
    value: string;
}
export type EntityFormMode = 'add' | 'edit' | 'view';

@Component({
    selector: 'app-form-agent',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        DropdownModule,
        InputTextModule,
        InputTextareaModule,
        ButtonModule,
    ],
    templateUrl: './form-agent.component.html',
    styleUrls: ['./form-agent.component.scss']
})

export class FormAgentComponent implements OnInit, OnDestroy, OnChanges {
    @Input() mode: EntityFormMode = 'add';
    @Input() agentSelected: any;

    isSaving = false;
    today = new Date();
    public agentForm: FormGroup;
    private destroy$ = new Subject<void>();

    classifications: any[] = [];
    categories: any[] = [];
    skills: any[] = [];
    generalDirections: any[] = [];
    structures: any[] = [];
    agents: any[] = [];
    directors: any[] = [];
    structureManagers: any[] = [];
    employees: any[] = [];

    isNPlusOneTruncated = false;
    isNPlusTwoTruncated = false;
    isDirectorTruncated = false;
    isRespoStructTruncated = false;


    ngOnChanges(changes: SimpleChanges): void {
        if (changes['agentSelected'] && changes['agentSelected'].currentValue) {
            this.patchForm(changes['agentSelected'].currentValue);

            const genderControl = this.agentForm?.get('gender');

            genderControl?.valueChanges.subscribe(genderValue => {
                this.updateMaritalStatusOptions(genderValue);
            });

            this.updateMaritalStatusOptions(genderControl?.value);
        }
    }

    private updateMaritalStatusOptions(gender: string): void {
        this.situationsFamiliales = [
            { name: 'Célibataire', value: 'C' },
            { name: gender === 'F' ? 'Mariée' : 'Marié', value: 'M' },
            { name: gender === 'F' ? 'Divorcée' : 'Divorcé', value: 'D' },
            { name: gender === 'F' ? 'Veuve' : 'Veuf', value: 'V' }
        ];
    }

    patchForm(entity: any): void {
        if (this.agentForm) {
            this.agentForm.patchValue(entity);
        }
    }

    situationsFamiliales: DropdownOption[] = [
        { name: 'Célibataire', value: 'C' },
        { name: 'Marié(e)', value: 'M' },
        { name: 'Divorcé(e)', value: 'D' },
        { name: 'Veuf/Veuve', value: 'V' }
    ];

    civilities: DropdownOption[] = [
        { name: 'Monsieur', value: 'M.' },
        { name: 'Madame', value: 'Mme' },
        { name: 'Mademoiselle', value: 'Mlle' }
    ];

    sexes: DropdownOption[] = [
        { name: 'Masculin', value: 'M' },
        { name: 'Féminin', value: 'F' }
    ];

    typesContrat: DropdownOption[] = [
        { name: 'CDI', value: 'DI' },
        { name: 'CDD', value: 'DD' },
        { name: 'CDD-TTI', value: 'CDD_TTI' },
        { name: 'AU', value: 'AU' }
    ];

    constructor(private fb: FormBuilder, private agentsService: AgentsService,
        private notificationService: NotificationService, private router: Router,) { }

    ngOnInit(): void {
        this.initForm();

        this.agentsService.fetchClassifications();
        this.agentsService.classifications$
            .pipe(takeUntil(this.destroy$))
            .subscribe(data => {
                this.classifications = data ?? [];
            });
        this.agentsService.fetchCategories();
        this.agentsService.categories$
            .pipe(takeUntil(this.destroy$))
            .subscribe(data => {
                this.categories = data ?? [];
            });
        this.agentsService.fetchSkills();
        this.agentsService.skills$
            .pipe(takeUntil(this.destroy$))
            .subscribe(data => {
                this.skills = data ?? [];
            });
        this.agentsService.fetchGeneralDirections();
        this.agentsService.generalDirections$
            .pipe(takeUntil(this.destroy$))
            .subscribe(data => {
                this.generalDirections = data ?? [];
            });
        this.setupStructures();
        this.agentsService.structures$
            .pipe(takeUntil(this.destroy$))
            .subscribe(data => {
                this.structures = data ?? [];
            });
        this.agentsService.fetchDirectors();
        this.agentsService.directors$
            .pipe(takeUntil(this.destroy$))
            .subscribe(data => {
                this.directors = data ?? [];
            });
        this.setupStructureManagers();
        this.agentsService.structureManagers$
            .pipe(takeUntil(this.destroy$))
            .subscribe(data => {
                this.structureManagers = data ?? [];
            });
        this.agentsService.fetchEmployees();
        this.agentsService.employees$
            .pipe(takeUntil(this.destroy$))
            .subscribe(data => {
                this.employees = data ?? [];
            });

        if (this.mode === 'edit' || this.mode === 'view') {
            this.agentForm.patchValue(this.agentSelected);
        }
        if (this.mode === 'edit') {
            this.agentForm.get('directorId')?.patchValue(this.agentSelected.director.employeeId);
            this.agentForm.get('respoStructId')?.patchValue(this.agentSelected.respoStruct.employeeId);
            this.agentForm.get('nPlusTwoId')?.patchValue(this.agentSelected.nPlusTwo.employeeId);
            this.agentForm.get('nPlusOneId')?.patchValue(this.agentSelected.nPlusOne.employeeId);
        }
    }

    private setupStructureManagers(): void {
        this.agentForm.get('directorId')?.valueChanges
            .pipe(
                debounceTime(300),
                takeUntil(this.destroy$),
                distinctUntilChanged((prev, curr) => prev === curr)
            )
            .subscribe((directorId: any) => {
                this.agentsService.fetchStructureManagers(directorId);
            });
    }

    private setupStructures(): void {
        this.agentForm.get('directionCode')?.valueChanges
            .pipe(
                debounceTime(300),
                takeUntil(this.destroy$),
                distinctUntilChanged((prev, curr) => prev === curr)
            )
            .subscribe((directionCode: any) => {
                this.agentsService.fetchStructures(directionCode);
            });
    }

    private initForm(): void {
        this.agentForm = this.fb.group({
            firstName: ['', [Validators.required]],
            lastName: ['', [Validators.required]],
            employeeId: ['', [Validators.required]],
            birthDate: ['', [Validators.required]],
            email: ['', [Validators.required, Validators.email]],
            maritalStatus: ['', [Validators.required]],
            gender: ['', [Validators.required]],
            civility: ['', [Validators.required]],

            // non doc
            entryDate: ['', [Validators.required]],
            positionStartDate: ['', [Validators.required]],

            classificationCode: ['', [Validators.required]],
            contractType: ['', [Validators.required]],
            categoryCode: ['', [Validators.required]],
            categoryEntryDate: ['', [Validators.required]],

            directionCode: ['', [Validators.required]],

            organizationalEntityCode: ['', [Validators.required]],

            positionCode: ['', [Validators.required]],
            nPlusOneId: ['', [Validators.required]],
            nPlusTwoId: ['', [Validators.required]],

            directorId: ['', [Validators.required]],
            respoStructId: ['', [Validators.required]],
            // casRh: ['', [Validators.required]],

        });


        if (this.mode === 'view') {
            this.agentForm.disable();
        }
    }

    get firstName() { return this.agentForm.get('firstName'); }
    get lastName() { return this.agentForm.get('lastName'); }
    get employeeId() { return this.agentForm.get('employeeId'); }
    get birthDate() { return this.agentForm.get('birthDate'); }
    get email() { return this.agentForm.get('email'); }
    get maritalStatus() { return this.agentForm.get('maritalStatus'); }
    get gender() { return this.agentForm.get('gender'); }
    get civility() { return this.agentForm.get('civility'); }
    get entryDate() { return this.agentForm.get('entryDate'); }
    get positionStartDate() { return this.agentForm.get('positionStartDate'); }
    get classificationCode() { return this.agentForm.get('classificationCode'); }
    get contractType() { return this.agentForm.get('contractType'); }
    get categoryCode() { return this.agentForm.get('categoryCode'); }
    get categoryEntryDate() { return this.agentForm.get('categoryEntryDate'); }
    get directionCode() { return this.agentForm.get('directionCode'); }
    get organizationalEntityCode() { return this.agentForm.get('organizationalEntityCode'); }
    get positionCode() { return this.agentForm.get('positionCode'); }
    get directorId() { return this.agentForm.get('directorId'); }
    get respoStructId() { return this.agentForm.get('respoStructId'); }
    get nPlusOneId() { return this.agentForm.get('nPlusOneId'); }
    get nPlusTwoId() { return this.agentForm.get('nPlusTwoId'); }

    get isAddMode(): boolean { return this.mode === 'add'; }
    get isEditMode(): boolean { return this.mode === 'edit'; }
    get isViewMode(): boolean { return this.mode === 'view'; }
    get isFormDisabled(): boolean { return this.mode === 'view'; }

    getDropdownDisplayValue(value: string, options: DropdownOption[]): string {
        const option = options.find(opt => opt.value === value);
        return option ? option.name : value || '';
    }

    getMaritalStatusDisplayValue(): string {
        const maritalStatus = this.agentForm?.get('maritalStatus')?.value;
        const gender = this.agentForm?.get('gender')?.value;

        return this.getDropdownDisplayValueWithGender(maritalStatus, gender);
    }

    private getDropdownDisplayValueWithGender(value: string, gender: string): string {
        switch (value) {
            case 'C': return 'Célibataire';
            case 'M': return gender === 'F' ? 'Mariée' : 'Marié';
            case 'D': return gender === 'F' ? 'Divorcée' : 'Divorcé';
            case 'V': return gender === 'F' ? 'Veuve' : 'Veuf';
            default: return '';
        }
    }

    onSubmit(): void {
        if (this.agentForm.valid) {
            if (this.mode === 'add') {
                const payload = this.agentForm.getRawValue();
                this.agentsService.fetchCreateAgentsSimple(
                    payload,
                    this.notificationService,
                    () => {
                        this.onCancel();
                    }
                );
            } else if (this.mode === 'edit') {
                this.notificationService.success('Agent modifié avec succès!');
                const payload = this.agentForm.getRawValue();
                this.agentsService.fetchUpdateAgentsSimple(
                    payload,
                    this.notificationService,
                    () => {
                        this.onCancel();
                    }
                );
            }
        } else {
            this.notificationService.error('Veuillez corriger les erreurs dans le formulaire.');

            // Marquer tous les champs comme touchés pour afficher les erreurs
            Object.keys(this.agentForm.controls).forEach(key => {
                const control = this.agentForm.get(key);
                control?.markAsTouched();
            });
        }
    }

    onCancel(): void {
        try {
            // Essayer d'abord la navigation Angular
            this.router.navigate(['/agent-repository/agents']);
        } catch (error) {
            console.error('Erreur de navigation Angular:', error);
            // Fallback : retour en arrière dans l'historique
            window.history.back();
        }
    }


    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }


    getNPlusOneDisplay(): string {
        return `${this.agentSelected?.nPlusOne.fullName}`;
    }

    getNPlusTwoDisplay(): string {
        return `${this.agentSelected?.nPlusTwo.fullName}`;
    }

    getDirectorDisplay(): string {
        return this.agentSelected?.director?.fullName || 'Non défini';
    }

    getRespoStructDisplay(): string {
        return this.agentSelected?.respoStruct?.firstName || 'Non défini';
    }

    isTextTruncated(element: ElementRef): boolean {
        if (!element?.nativeElement) return false;
        const el = element.nativeElement;
        const textEl = el.querySelector('.text-value');
        return textEl ? textEl.scrollWidth > textEl.clientWidth : false;
    }

}