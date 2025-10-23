import { Component, EventEmitter, inject, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from "@angular/core";
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { AgentsService } from "@pages/admin-pvch/agent-repository/agents/services/agents.service";
import { NotificationService } from "@core/services/notification.service";
import { EntitiesListService } from "../../../services/entities-list.service";
import { Router } from "@angular/router";

interface DropdownOption {
    name: string;
    value: string;
}
export type EntityFormMode = 'add' | 'edit' | 'view';

@Component({
    selector: 'app-form-entity',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        DropdownModule,
        InputTextModule,
        InputTextareaModule,
        ButtonModule,
    ],
    templateUrl: './form-entity.component.html',
    styleUrls: ['./form-entity.component.scss']
})

export class FormEntityComponent implements OnInit, OnDestroy, OnChanges {
    @Input() mode: EntityFormMode = 'add';
    @Input() entitySelected: any;
    @Output() goToBack = new EventEmitter<any>();
    entityForm: FormGroup;
    isSaving = false;

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['entitySelected'] && changes['entitySelected'].currentValue) {
            this.patchForm(changes['entitySelected'].currentValue);
        }
    }

    patchForm(entity: any): void {
        if (this.entityForm) {
            this.entityForm.patchValue(entity);
            this.entityForm.get('parentCode')?.setValue(this.entitySelected.parent);
        }
    }
    types: DropdownOption[] = [
        { name: 'Service', value: 'service' },
        { name: 'Section', value: 'section' },
        { name: 'Sous-section', value: 'sous-section' },
        { name: 'Direction', value: 'direction' }
    ];
    generalDirections: any[] = [];
    structures: any[] = [];
    directors: any[] = [];
    employees: any[] = [];
    private agentsService = inject(AgentsService);
    private entitiesListService = inject(EntitiesListService);
    private readonly destroy$ = new Subject<void>();

    constructor(
        private fb: FormBuilder,
        private notificationService: NotificationService,
        private router: Router,
    ) { }

    ngOnInit(): void {
        console.log("entitySelected", this.entitySelected);

        this.initForm();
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
        this.agentsService.fetchEmployees();
        this.agentsService.employees$
            .pipe(takeUntil(this.destroy$))
            .subscribe(data => {
                this.employees = data ?? [];
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    private initForm(): void {
        this.entityForm = this.fb.group({
            code: ['', [Validators.required]],
            managerId: ['', [Validators.required]],
            parentCode: ['', [Validators.required]],
            directionCode: ['', [Validators.required]],
            type: ['', [Validators.required]],
            name: ['', [Validators.required]],
        });

        if (this.mode === 'edit' || this.mode === 'view') {
            this.entityForm.patchValue(this.entitySelected);
        }
        if (this.mode === 'view') {
            this.entityForm.disable();
        }
    }

    get name() { return this.entityForm.get('name'); }
    get code() { return this.entityForm.get('code'); }
    get managerId() { return this.entityForm.get('managerId'); }
    get type() { return this.entityForm.get('type'); }
    get parentCode() { return this.entityForm.get('parentCode'); }
    get directionCode() { return this.entityForm.get('directionCode'); }

    get isAddMode(): boolean { return this.mode === 'add'; }
    get isEditMode(): boolean { return this.mode === 'edit'; }
    get isViewMode(): boolean { return this.mode === 'view'; }
    get isFormDisabled(): boolean { return this.mode === 'view'; }

    getDropdownDisplayValue(value: string, options: DropdownOption[]): string {
        const option = options.find(opt => opt.value === value);
        return option ? option.name : value || '';
    }

    private setupStructures(): void {
        this.entityForm.get('directionCode')?.valueChanges
            .pipe(
                debounceTime(300),
                takeUntil(this.destroy$),
                distinctUntilChanged((prev, curr) => prev === curr)
            )
            .subscribe((directionCode: any) => {
                this.agentsService.fetchStructures(directionCode);
            });
    }

    onSubmit(): void {
        if (this.entityForm.valid) {
            if (this.mode === 'add') {
                const payload = this.entityForm.getRawValue();
                this.entitiesListService.storeEntity(
                    payload,
                    this.notificationService,
                    () => {
                        this.onCancel();
                    }
                );
            } else if (this.mode === 'edit') {
                this.notificationService.success('Entity modifié avec succès!');
                const payload = this.entityForm.getRawValue();
                this.entitiesListService.updateEntity(
                    payload,
                    this.notificationService,
                    () => {
                        this.onCancel();
                    }
                );
            }
        } else {
            this.notificationService.error('Veuillez corriger les erreurs dans le formulaire.');

            Object.keys(this.entityForm.controls).forEach(key => {
                const control = this.entityForm.get(key);
                control?.markAsTouched();
            });
        }
    }

    onCancel(): void {
        this.goToBack.emit();
    }

}