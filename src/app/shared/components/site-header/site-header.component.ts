import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, MessageCircle, Sparkles } from 'lucide-angular';
import { CatalogService } from '../../../core/services/catalog.service';
@Component({selector:'app-site-header',standalone:true,imports:[RouterLink,LucideAngularModule],template:`
<header class="site-header">
 <a routerLink="/" class="brand" aria-label="Baúl de Aitana, inicio"><span class="brand-mark"><lucide-icon [img]="sparkles" [size]="26"/></span><span>Baúl de <b>Aitana</b><small>Juguetes que inspiran</small></span></a>
 <a class="contact compact" [href]="service.contact()" target="_blank" rel="noopener noreferrer"><lucide-icon [img]="message" [size]="19"/> WhatsApp</a>
</header>`})
export class SiteHeaderComponent{service=inject(CatalogService);message=MessageCircle;sparkles=Sparkles;}
