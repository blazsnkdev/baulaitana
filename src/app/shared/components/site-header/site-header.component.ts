import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, MessageCircle } from 'lucide-angular';
import { CatalogService } from '../../../core/services/catalog.service';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <header class="site-header">

      <a routerLink="/" class="brand">

        <img src="logo-baulaitana.webp"
             class="brand-logo"
             alt="Baúl de Aitana">

        <span>
          Baúl de <b>Aitana</b>
          <small>Juguetes que inspiran</small>
        </span>

      </a>

      <a class="contact compact"
         [href]="service.contact()"
         target="_blank"
         rel="noopener noreferrer">

        <lucide-icon [img]="message" [size]="19"/>
        WhatsApp

      </a>

    </header>
  `,
  styles: [`
    .site-header {
      min-height: 80px;
      padding: 8px clamp(16px, 5vw, 76px);
    }

    .brand-logo {
      height: 70px;
      width: auto;
      object-fit: contain;
      border-radius: 10px;
      transition: transform .3s ease;
    }

    .brand-logo:hover {
      transform: scale(1.05);
    }

    @media (max-width: 700px) {
      .brand-logo {
        height: 48px;
      }

      .brand {
        font-size: 18px;
      }
    }
  `]
})
export class SiteHeaderComponent {
  service = inject(CatalogService);
  message = MessageCircle;
}