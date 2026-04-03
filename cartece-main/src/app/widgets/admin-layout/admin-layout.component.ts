import { Component } from '@angular/core';
import { SearchService } from 'src/app/core/services/recherche.service';

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css']
})
export class AdminLayoutComponent {

  isSidebarOpen = true;
  globalSearchTerm = '';

  constructor(private rechercheService: SearchService) {}

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  onSearchChange(): void {
    this.rechercheService.updateSearch(this.globalSearchTerm);
  }
}
