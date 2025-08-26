import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-objectives-declination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './objectives-declination.component.html',
  styleUrls: ['./objectives-declination.component.scss']
})
export class ObjectivesDeclinationComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    console.log('Objectives Declination Component initialized');
  }
}
