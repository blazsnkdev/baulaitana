import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, MessageCircle } from 'lucide-angular';
import { CatalogService } from '../../../core/services/catalog.service';
import { CartToggleComponent } from '../cart-toggle/cart-toggle.component';

@Component({
 selector:'app-site-header',standalone:true,
 imports:[RouterLink,LucideAngularModule,CartToggleComponent],
 template:`
 <header class="site-header">
  <a routerLink="/" class="brand" aria-label="Baúl de Aitana, inicio">
   <img class="logo" src="logo-baulaitana.webp" alt="Baúl de Aitana">
   <span>Baúl de <b>Aitana</b><small>Juguetes que inspiran</small></span>
  </a>
  <div class="header-actions">
   <a class="contact compact" [href]="service.contact()" target="_blank" rel="noopener noreferrer"><lucide-icon [img]="message" [size]="19"/><span>WhatsApp</span></a>
   <app-cart-toggle/>
  </div>
 </header>`,
 styles:[`
 .logo{width:56px;height:56px;object-fit:contain;border-radius:9px;display:block;flex-shrink:0}
 .header-actions{display:flex;align-items:center;gap:10px;justify-content:flex-end;flex-shrink:0}
 @media(max-width:600px){.logo{width:40px;height:40px}.header-actions{gap:6px}.header-actions .contact{padding:9px}.header-actions .contact span{display:none}}
 @media(max-width:350px){.brand{font-size:16px}.brand small{display:none}}
 `]
})
export class SiteHeaderComponent{service=inject(CatalogService);message=MessageCircle;}
