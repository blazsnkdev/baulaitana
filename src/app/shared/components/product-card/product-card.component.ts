import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { LucideAngularModule, MessageCircle, Maximize2, ArrowRight } from 'lucide-angular';
import { Slide } from '../../../core/models/toy.model';
import { CatalogService } from '../../../core/services/catalog.service';
@Component({selector:'app-product-card',standalone:true,imports:[LucideAngularModule],templateUrl:'./product-card.component.html',styleUrl:'./product-card.component.css'})
export class ProductCardComponent {
 @Input({required:true}) slide!:Slide;
 @Input() current=true;
 @Input() preview=false;
 @Input() imageOverride='';
 @Input() zoomed=false;
 @Output() activate=new EventEmitter<void>();
 @Output() next=new EventEmitter<void>();
 service=inject(CatalogService);message=MessageCircle;maximize=Maximize2;arrow=ArrowRight;
 get image(){return this.imageOverride || (this.slide.kind==='cover'?'images/portada.webp':this.service.image(this.slide.toy));}
 get mode(){return this.slide.kind==='product'?this.slide.toy.image_mode:'full';}
 get legacy(){return this.mode!=='full';}
 get label(){return this.slide.kind==='cover'?'Portada del catálogo':'Juguete '+this.slide.toy.id;}
 get link(){return this.service.contact(this.slide.kind==='product'?this.slide.toy:undefined);}
}
