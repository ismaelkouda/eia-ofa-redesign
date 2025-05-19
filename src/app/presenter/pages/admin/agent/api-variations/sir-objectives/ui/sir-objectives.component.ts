import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ObjectivesViewComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-view/objectives-view.component';

@Component({
  selector: 'app-sir-objectives',
  templateUrl: './sir-objectives.component.html',
  standalone: true,
  imports: [ObjectivesViewComponent],
  styleUrls: ['./sir-objectives.component.scss'],
})
export class SirObjectivesComponent implements OnInit {
  constructor(
    private title: Title,
    private route: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.route.data.subscribe((data) => {
      const dynamicTitle = data['dynamicTitle'];
      this.title.setTitle(dynamicTitle);
    });
  }
}
