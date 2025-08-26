import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-contributive',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './contributive.component.html',
  styleUrls: ['./contributive.component.scss']
})
export class ContributiveComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    console.log('Contributive Component initialized');
  }
}
