import { Component, inject } from '@angular/core';
import {
  LucideAngularModule,
  Copy,
  MessageCircle,
  X
} from 'lucide-angular';

import { CatalogService } from '../../../core/services/catalog.service';

interface FooterItem {
  name: string;
  image: string;
  caption: string;
  description: string;
  payment?: boolean;
  qr?: boolean;
}

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './site-footer.component.html',
  styleUrl: './site-footer.component.css'
})
export class SiteFooterComponent {

  readonly service = inject(CatalogService);

  readonly copyIcon = Copy;
  readonly message = MessageCircle;
  readonly closeIcon = X;

  readonly bankAccount = '19124811818041';
  readonly paymentNumber = '941111695';
  readonly accountHolder = 'Carolay Stefania Ramirez Milla';

  readonly deliveries: FooterItem[] = [
    {
      name: 'Shalom',
      image: 'shalom.png',
      caption: 'Envíos a provincias',
      description: 'Coordinamos el destino y el costo de envío por WhatsApp.'
    },
    {
      name: 'Marvisur',
      image: 'marvisur.png',
      caption: 'Envíos a provincias',
      description: 'Coordinamos el destino y el costo de envío por WhatsApp.'
    },
    {
      name: 'Línea 1',
      image: 'linea1.webp',
      caption: 'Entregas en Lima',
      description: 'Entregamos en estaciones de la Línea 1 del Metro de Lima y otros puntos previa coordinación.'
    }
  ];

  readonly payments: FooterItem[] = [
    {
      name: 'Yape',
      image: 'yape.webp',
      caption: 'Ver código QR',
      description: 'Escanea el QR o copia nuestro número de celular.',
      payment: true,
      qr: true
    },
    {
      name: 'Plin',
      image: 'plin.webp',
      caption: 'Ver número',
      description: 'Copia nuestro número y realiza tu pago desde Plin.',
      payment: true
    }
  ];

  selected: FooterItem | null = null;
  status = '';

  open(item: FooterItem, dialog: HTMLDialogElement): void {
    this.selected = item;
    this.status = '';
    dialog.showModal();
  }

  close(dialog: HTMLDialogElement): void {
    dialog.close();
    this.status = '';
  }

  async copy(value: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
      this.status = '¡Número copiado!';
    } catch {
      this.status = 'Selecciona y copia el número manualmente.';
    }
  }
}