import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { NotificationService } from '@core/services/notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SkillsAffectedService } from '@core/services/skills-affected.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-add-post',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    DropdownModule,
    FormsModule,
  ],
  templateUrl: './add-post.component.html',
  styleUrl: './add-post.component.scss'
})
export class AddPostComponent implements OnInit {
  @ViewChild('modal', { static: true }) content!: TemplateRef<any>;
  @Output() reloadPosts = new EventEmitter<void>();
  @Output() reloadDisable = new EventEmitter<void>();
  isLoading: boolean = false;
  unassignedPosts: any[] = [];
  skillLevels: any[] = []
  skillCode: string = '';
  skillLevelReferenceCode: string = '';
  positionCode: string = '';

  constructor(
    private skillsAffectedService: SkillsAffectedService,
    private notificationService: NotificationService,
    private ngbModal: NgbModal,
    private route: ActivatedRoute,
  ) { }

  ngOnInit(): void {
    const positionCode = this.route.snapshot.paramMap.get('code')!;
    this.positionCode = positionCode;
    this.loadPostUnassignedSkills(positionCode);
    this.loadSkillLevels();
  }

  loadPostUnassignedSkills(positionCode: string): void {
    this.skillsAffectedService.getPostUnassignedSkills(positionCode).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.unassignedPosts = result.data?.data;
          console.log('Unassigned posts loaded:', this.unassignedPosts);
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      }
    });
  }

  loadSkillLevels(): void {
    this.skillsAffectedService.getSkillLevels().subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.skillLevels = result.data?.data;
          console.log('Skill levels loaded:', this.skillLevels);
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      }
    });
  }

  addPosts() {
    this.isLoading = true;
    const skills = [
      {
        skillLevelReferenceCode: this.skillLevelReferenceCode,
        skillCode: this.skillCode
      }
    ]

    this.skillsAffectedService.assignSkillsAssignedPost(skills, this.positionCode).subscribe({
      next: (result) => {
        if (result.error === false) {
          this.notificationService.success("Post(s) affecté(s) au niveau avec succès!");
          this.ngbModal.dismissAll();
          this.skillLevelReferenceCode = '';
          this.skillCode = '';
          this.reloadPosts.emit();
          this.reloadDisable.emit();
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

  getTemplate(): TemplateRef<any> {
    return this.content;
  }
}
