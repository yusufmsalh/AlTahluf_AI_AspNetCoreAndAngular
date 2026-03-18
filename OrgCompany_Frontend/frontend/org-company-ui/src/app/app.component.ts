import { Component } from '@angular/core';
import { Router } from '@angular/router';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-root',
  template: `
    <mat-sidenav-container class="app-container">
      <!-- ── Sidebar ────────────────────────────────────────────────────── -->
      <mat-sidenav #sidenav mode="side" opened class="app-sidenav">
        <div class="sidenav-header">
          <mat-icon class="logo-icon">business</mat-icon>
          <span class="logo-text">OrgCompany</span>
        </div>
        <mat-divider></mat-divider>
        <mat-nav-list>
          <a mat-list-item
             *ngFor="let item of navItems"
             [routerLink]="item.route"
             routerLinkActive="active-link"
             [routerLinkActiveOptions]="{ exact: false }">
            <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
            <span matListItemTitle>{{ item.label }}</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>

      <!-- ── Main Content ───────────────────────────────────────────────── -->
      <mat-sidenav-content class="app-content">
        <mat-toolbar color="primary" class="app-toolbar">
          <button mat-icon-button (click)="sidenav.toggle()" aria-label="Toggle menu">
            <mat-icon>menu</mat-icon>
          </button>
          <span class="toolbar-title">Organization & Company Manager</span>
          <span class="spacer"></span>
          <button mat-icon-button matTooltip="API Docs (Swagger)" (click)="openSwagger()">
            <mat-icon>api</mat-icon>
          </button>
        </mat-toolbar>

        <main class="main-content">
          <router-outlet></router-outlet>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .app-container { height: 100vh; }

    .app-sidenav {
      width: 240px;
      background: #1a237e;
      color: #fff;
    }

    .sidenav-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 16px;
      background: rgba(255,255,255,0.05);

      .logo-icon { font-size: 28px; width: 28px; height: 28px; color: #90caf9; }
      .logo-text { font-size: 18px; font-weight: 600; color: #fff; }
    }

    mat-nav-list {
      padding-top: 8px;

      a[mat-list-item] {
        color: rgba(255,255,255,0.75);
        margin: 4px 8px;
        border-radius: 8px;
        transition: background 0.2s;

        &:hover { background: rgba(255,255,255,0.1); color: #fff; }
        &.active-link { background: rgba(255,255,255,0.15); color: #fff; font-weight: 500; }

        mat-icon { color: rgba(255,255,255,0.7); }
      }
    }

    .app-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    }

    .toolbar-title { font-size: 18px; margin-left: 8px; }
    .spacer { flex: 1 1 auto; }

    .main-content { padding: 24px; min-height: calc(100vh - 64px); }
  `]
})
export class AppComponent {
  navItems: NavItem[] = [
    { label: 'Organizations', icon: 'corporate_fare', route: '/organizations' },
    { label: 'Companies',     icon: 'domain',         route: '/companies' }
  ];

  constructor(private router: Router) {}

  openSwagger(): void {
    window.open('https://localhost:5001/swagger', '_blank');
  }
}
