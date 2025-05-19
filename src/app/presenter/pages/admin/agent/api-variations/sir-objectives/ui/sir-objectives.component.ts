import { Component, HostListener, OnInit } from '@angular/core';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { Title } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ObjectiveCardComponent } from '@components/objectives-card/objectives-card.component';

@Component({
  selector: 'app-sir-objectives',
  templateUrl: './sir-objectives.component.html',
  standalone: true,
  imports: [EmptyDataComponent, FormsModule, ReactiveFormsModule, ObjectiveCardComponent],
  styleUrls: ['./sir-objectives.component.scss'],
})
export class SirObjectivesComponent implements OnInit {
  searchTerm: string = '';
  allObjectives: any[] = [];
  filteredObjectives = [...this.allObjectives];
  displayedObjectives: any[] = [];

  itemsPerPage = 5;
  currentPage = 0;
  selectedFilter = 'Tous';

  constructor(
    private title: Title,
    private route: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.route.data.subscribe((data) => {
      const dynamicTitle = data['dynamicTitle'];
      this.title.setTitle(dynamicTitle);
    });

    this.allObjectives = Array.from({ length: 20 }, (_, i) => {
      const titles = [
        'Augmenter le chiffre d’affaires de 15%',
        'Améliorer l’indice de satisfaction client',
        'Former 100% de l’équipe aux nouvelles procédures',
        'Réduire le délai de traitement des commandes',
        'Augmenter la notoriété de la marque',
        'Développer de nouveaux partenariats stratégiques',
        'Optimiser la gestion des stocks',
        'Déployer un nouveau site internet',
        'Mettre en place un programme de fidélité client',
        'Réduire les coûts opérationnels de 10%',
      ];

      const descriptions = [
        'Déployer des actions commerciales pour accroître le chiffre d’affaires sur l’année 2025.',
        'Améliorer le NPS (Net Promoter Score) de 10 points d’ici la fin du trimestre.',
        'Organiser des sessions de formation pour assurer la montée en compétence des équipes.',
        'Optimiser les processus logistiques pour réduire les délais de 20%.',
        'Lancer une campagne de communication pour renforcer l’image de marque.',
        'Signer 5 nouveaux contrats de partenariat avant la fin du semestre.',
        'Réduire les ruptures de stock par une meilleure prévision de la demande.',
        'Concevoir et mettre en ligne un nouveau site web corporate.',
        'Créer un programme de fidélisation et atteindre 500 adhésions en 6 mois.',
        'Identifier et réduire les dépenses inutiles dans les processus internes.',
      ];

      return {
        id: i + 1,
        name: titles[i % titles.length],
        description: descriptions[i % descriptions.length],
        deadline: `15/${(i % 12) + 1}/2025`,
        status: i % 2 === 0 ? 'En cours' : 'Terminé',
      };
    });

    this.filteredObjectives = [...this.allObjectives];
    this.loadObjectives();
  }

  loadObjectives() {
    const start = this.currentPage * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    const nextObjectives = this.filteredObjectives.slice(start, end);
    this.displayedObjectives = [...this.displayedObjectives, ...nextObjectives];
    this.currentPage++;
  }

  @HostListener('window:scroll', [])
  onScroll(): void {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 2) {
      this.loadObjectives();
    }
  }

  filterObjectives(status: string) {
    this.selectedFilter = status;
    this.displayedObjectives = [];
    this.currentPage = 0;

    if (status === 'Tous') {
      this.filteredObjectives = [...this.allObjectives];
    } else {
      this.filteredObjectives = this.allObjectives.filter((obj) => obj.status === status);
    }

    this.loadObjectives();
  }

  applySearchFilter() {
    const search = this.searchTerm.toLowerCase().trim();
    if (!search) {
      this.displayedObjectives = [...this.filteredObjectives];
    } else {
      this.displayedObjectives = this.filteredObjectives.filter(
        (obj) =>
          obj.name.toLowerCase().includes(search) || obj.description.toLowerCase().includes(search),
      );
    }
  }
}
