import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="container footer-inner">
        <div>
          <h3 class="footer-title">StayScape</h3>
          <p class="footer-desc">
            Thoughtfully curated Indian stays paired with your post-booking Smart Stay Companion.
          </p>
        </div>
        <div class="footer-links">
          <a routerLink="/">Home</a>
          <a routerLink="/hotels">Explore Hotels</a>
          <a routerLink="/manage-booking">Manage Booking</a>
          <a routerLink="/favourites">My Favourites</a>
        </div>
        <div class="footer-meta">
          <span>Full-Stack Reference Architecture • Angular + Spring Boot + MySQL</span>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: var(--primary);
      color: #d6e0ea;
      padding: 36px 0;
      margin-top: auto;
    }
    .footer-inner {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
    }
    .footer-title {
      color: #ffffff;
      margin-bottom: 4px;
      font-size: 1.25rem;
    }
    .footer-desc {
      margin: 0;
      font-size: 0.88rem;
      color: #b7c6d6;
      max-width: 380px;
    }
    .footer-links {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      font-size: 0.9rem;
    }
    .footer-links a:hover {
      color: #ffffff;
      text-decoration: underline;
    }
    .footer-meta {
      width: 100%;
      padding-top: 18px;
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      font-size: 0.8rem;
      color: #9cb0c4;
    }
  `]
})
export class FooterComponent {}
