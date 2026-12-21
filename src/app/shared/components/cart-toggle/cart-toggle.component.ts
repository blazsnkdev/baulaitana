import { Component, inject } from '@angular/core';
import { LucideAngularModule, ShoppingCart } from 'lucide-angular';
import { CartService } from '../../../core/services/cart.service';
@Component({
 selector:'app-cart-toggle',standalone:true,imports:[LucideAngularModule],
 template:`<button type="button" class="cart-toggle" (click)="cart.toggle()" [attr.aria-expanded]="cart.open()" aria-controls="catalog-cart"><lucide-icon [img]="icon" [size]="19"/> <span>Mi carrito</span> <strong>{{cart.count()}}</strong></button>`,
 styles:[`:host{display:inline-flex}.cart-toggle{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:0;border-radius:999px;padding:9px 15px;min-height:36px;background:#803b9e;color:white;font:inherit;font-size:13px;font-weight:750;white-space:nowrap;cursor:pointer}.cart-toggle strong{background:#d72c73;border-radius:20px;min-width:22px;padding:2px 5px;text-align:center}@media(max-width:600px){.cart-toggle{padding:8px}.cart-toggle span{display:none}}`]
})
export class CartToggleComponent {cart=inject(CartService);icon=ShoppingCart;}
