import { Component, HostListener, OnInit } from '@angular/core';

@Component({
  selector: 'app-my-challenges',
  templateUrl: './my-challenges.component.html',
  standalone: true,
  styleUrls: ['./my-challenges.component.scss']
})
export class MyChallengesComponent implements OnInit {
  allChallenges: any[] = [];
  displayedChallenges: any[] = [];
  itemsPerPage = 5;
  currentPage = 0;

  ngOnInit() {
    this.allChallenges = Array.from({ length: 30 }, (_, i) => ({
      title: `Challenge ${i + 1}`,
      description: `Description de l'objectif pour le challenge ${i + 1}`,
      goal: `${(i + 1) * 5} ventes`,
      deadline: `30/0${(i % 9) + 1}/2025`,
      status: i % 2 === 0 ? 'En cours' : 'Terminé'
    }));

    this.loadChallenges();
  }

  loadChallenges() {
    const start = this.currentPage * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    const nextChallenges = this.allChallenges.slice(start, end);
    this.displayedChallenges = [...this.displayedChallenges, ...nextChallenges];
    this.currentPage++;
  }

  @HostListener('window:scroll', [])
  onScroll(): void {
    if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 2) {
      this.loadChallenges();
    }
  }
}
