import { Component, HostListener, OnInit } from '@angular/core';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';

@Component({
  selector: 'app-my-challenges',
  templateUrl: './my-challenges.component.html',
  standalone: true,
  imports: [EmptyDataComponent],
  styleUrls: ['./my-challenges.component.scss']
})
export class MyChallengesComponent implements OnInit {
  allChallenges: any[] = [];
  displayedChallenges: any[] = [];
  filteredChallenges: any[] = [];

  itemsPerPage = 5;
  currentPage = 0;
  selectedFilter = 'Tous';

  ngOnInit() {
    this.allChallenges = Array.from({ length: 30 }, (_, i) => {
      const titles = [
        'Atteindre 100% de l’objectif trimestriel',
        'Améliorer la satisfaction client',
        'Finaliser le déploiement du nouveau CRM',
        'Organiser la semaine de formation interne',
        'Augmenter la visibilité sur les réseaux sociaux',
        'Réduire le taux d’absentéisme',
        'Lancer la campagne marketing Q2',
        'Améliorer le processus de recrutement',
        'Mettre à jour les procédures qualité',
        'Développer une nouvelle offre commerciale'
      ];
    
      const descriptions = [
        'Travailler avec les équipes pour dépasser les attentes commerciales fixées.',
        'Analyser les retours clients et augmenter le taux de satisfaction de 15%.',
        'Assurer la mise en production du nouveau CRM avant la fin du trimestre.',
        'Coordonner les sessions de formation pour l’ensemble des collaborateurs.',
        'Booster notre présence en ligne avec des campagnes sponsorisées.',
        'Mettre en place un programme de bien-être pour réduire les absences.',
        'Lancer une nouvelle campagne publicitaire ciblée.',
        'Optimiser le processus RH pour réduire le temps de recrutement de 20%.',
        'Réviser les manuels qualité selon la dernière norme ISO.',
        'Concevoir et promouvoir une offre adaptée aux PME.'
      ];
    
      const goals = [
        '100 ventes réalisées',
        '15% de satisfaction client supplémentaire',
        'Déploiement complet du CRM',
        '50 collaborateurs formés',
        '10 000 nouveaux abonnés',
        'Taux d’absentéisme réduit de 10%',
        'Campagne publicitaire en ligne lancée',
        'Réduction de 20% du délai d’embauche',
        'Mise à jour 100% des procédures',
        'Lancement de l’offre PME'
      ];
    
      return {
        id: i + 1,
        title: titles[i % titles.length],
        description: descriptions[i % descriptions.length],
        goal: goals[i % goals.length],
        deadline: `30/${(i % 9) + 1}/2025`,
        status: i % 2 === 0 ? 'En cours' : 'Terminé'
      };
    });
    

    this.filteredChallenges = [...this.allChallenges];
    this.loadChallenges();
  }

  loadChallenges() {
    const start = this.currentPage * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    const nextChallenges = this.filteredChallenges.slice(start, end);
    this.displayedChallenges = [...this.displayedChallenges, ...nextChallenges];
    this.currentPage++;
  }

  @HostListener('window:scroll', [])
  onScroll(): void {
    if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 2) {
      this.loadChallenges();
    }
  }

  filterChallenges(status: string) {
    this.selectedFilter = status;
    this.displayedChallenges = [];
    this.currentPage = 0;

    if (status === 'Tous') {
      this.filteredChallenges = [...this.allChallenges];
    } else {
      this.filteredChallenges = this.allChallenges.filter(challenge => challenge.status === status);
    }
    this.loadChallenges();
  }
}
