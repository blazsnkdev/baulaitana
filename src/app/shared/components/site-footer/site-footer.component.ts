import { Component, inject } from '@angular/core';
import { LucideAngularModule, Truck, MapPin, CreditCard, QrCode, Copy, MessageCircle } from 'lucide-angular';
import { CatalogService } from '../../../core/services/catalog.service';

@Component({
  selector:'app-site-footer',
  standalone:true,
  imports:[LucideAngularModule],
  templateUrl:'./site-footer.component.html',
  styleUrl:'./site-footer.component.css'
})
export class SiteFooterComponent {
  service=inject(CatalogService);
  truck=Truck;pin=MapPin;card=CreditCard;qr=QrCode;copyIcon=Copy;message=MessageCircle;
  readonly bankAccount='19124811818041';
  readonly paymentNumber='941111695';
  readonly accountHolder='Carolay Stefania Ramirez Milla';
  status='';
  async copy(value:string){
    try{await navigator.clipboard.writeText(value);this.status='Número copiado.';}
    catch{this.status='Selecciona y copia el número manualmente.';}
  }
}
