import { Component } from '@angular/core';
import { SearchService } from 'src/app/core/services/recherche.service';

@Component({
  selector: 'app-conteneuradmin',
  templateUrl: './conteneuradmin.component.html',
  styleUrls: ['./conteneuradmin.component.css']
})
export class ConteneuradminComponent {
  isSidebarOpen = true;
  globalSearchTerm = '';
  constructor(private RechercheService: SearchService) {}

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
}
onSearchChange(): void {
  this.RechercheService.updateSearch(this.globalSearchTerm);
}
}
