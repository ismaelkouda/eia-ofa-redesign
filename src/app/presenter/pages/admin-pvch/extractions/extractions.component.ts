import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-extractions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './extractions.component.html',
  styleUrls: ['./extractions.component.scss']
})
export class ExtractionsComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    console.log('Extractions Component initialized');
  }
}
