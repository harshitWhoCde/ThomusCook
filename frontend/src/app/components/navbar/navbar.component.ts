import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <div class="container navbar-inner">
        <a routerLink="/" class="brand" aria-label="StayScape Home">
          <span class="brand-mark">S</span>
          <span class="brand-text">
            <strong>StayScape</strong>
            <small>Smart Stay Platform</small>
          </span>
        </a>

        <button
          type="button"
          class="menu-toggle"
          (click)="mobileMenuOpen = !mobileMenuOpen"
          [attr.aria-expanded]="mobileMenuOpen"
          aria-label="Toggle navigation menu"
        >
          <span></span><span></span><span></span>
        </button>

        <nav class="nav-links" [class.open]="mobileMenuOpen" (click)="mobileMenuOpen = false">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
          <a routerLink="/hotels" routerLinkActive="active">Explore Hotels</a>
          <a routerLink="/manage-booking" routerLinkActive="active">Manage Booking</a>
          <a routerLink="/favourites" routerLinkActive="active">My Favourites</a>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
    }
    .navbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 70px;
      gap: 20px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 11px;
    }
    .brand-mark {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: linear-gradient(135deg, var(--primary), var(--accent));
      color: #ffffff;
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 700;
      font-size: 1.35rem;
      display: grid;
      place-items: center;
    }
    .brand-text {
      display: flex;
      flex-direction: column;
      line-height: 1.1;
    }
    .brand-text strong {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.2rem;
      color: var(--primary);
    }
    .brand-text small {
      font-size: 0.72rem;
      color: var(--text-muted);
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .nav-links a {
      padding: 8px 14px;
      border-radius: 8px;
      font-size: 0.93rem;
      font-weight: 500;
      color: var(--text-muted);
      transition: all 0.16s ease;
    }
    .nav-links a:hover {
      color: var(--primary);
      background: var(--bg-muted);
    }
    .nav-links a.active {
      color: var(--primary);
      font-weight: 600;
      background: #edf2f7;
    }
    .menu-toggle {
      display: none;
      flex-direction: column;
      gap: 5px;
      background: none;
      border: 1px solid var(--border);
      padding: 8px;
      border-radius: 8px;
      cursor: pointer;
    }
    .menu-toggle span {
      width: 22px;
      height: 2px;
      background: var(--primary);
      display: block;
    }
    @media (max-width: 768px) {
      .menu-toggle {
        display: flex;
      }
      .nav-links {
        display: none;
        position: absolute;
        top: 70px;
        left: 0;
        right: 0;
        background: #ffffff;
        flex-direction: column;
        align-items: stretch;
        padding: 12px 20px 18px;
        border-bottom: 1px solid var(--border);
        box-shadow: var(--shadow-md);
      }
      .nav-links.open {
        display: flex;
      }
    }
  `]
})
export class NavbarComponent {
  mobileMenuOpen = false;
}
