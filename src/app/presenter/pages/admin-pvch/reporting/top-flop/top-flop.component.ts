import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-top-flop',
  standalone: true,
  templateUrl: './top-flop.component.html',
  styleUrls: ['./top-flop.component.scss']
})
export class TopFlopComponent implements OnInit {

  constructor(private titleService: Title) { }

  ngOnInit(): void {
    this.titleService.setTitle('Top/Flop - Reporting PVCH');
  }
} 