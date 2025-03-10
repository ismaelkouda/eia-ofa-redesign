import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-rapport-box',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rapport-box.component.html',
  styleUrls: ['./rapport-box.component.scss']
})
export class RapportBoxComponent implements OnInit {
  
  @Input() showSlash: boolean = false;
  @Input() hideDigit: boolean = false;
  @Input() hidePercent: boolean = false;
  @Input() cardBorderColor: any;
  @Input() cardBgColor: any;
  @Input() legendColor: any;
  @Input() countColor: any;
  @Input() legend: string;
  @Input() count: any;
  @Input() taux: any;
  @Input() icon: any;


  constructor() { }

  ngOnInit(): void {
  }

  pipeValue(number: any) {
    return new Intl.NumberFormat('fr-FR').format(number);
  }
}
