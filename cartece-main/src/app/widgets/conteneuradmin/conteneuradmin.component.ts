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
  openMenu: string | null = null;

  constructor(private RechercheService: SearchService) {}

   toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

   toggleMenu(menu: string): void {
    this.openMenu = this.openMenu === menu ? null : menu;
  }

  onSearchChange(): void {
    this.RechercheService.updateSearch(this.globalSearchTerm);
  }
}