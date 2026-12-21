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
      </a>

      <a class="contact compact"
         [href]="service.contact()"
         target="_blank"
         rel="noopener noreferrer">

        <lucide-icon [img]="message" [size]="19"/>
        WhatsApp

      </a>

    </header>
  `
})
export class SiteHeaderComponent {
  service = inject(CatalogService);
  message = MessageCircle;
}