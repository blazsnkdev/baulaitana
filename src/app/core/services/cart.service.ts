import { Injectable, computed, signal } from '@angular/core';
import { Toy } from '../models/toy.model';

export interface CartLine { toy: Toy; quantity: number; }

@Injectable({providedIn:'root'})
export class CartService {
  readonly lines=signal<CartLine[]>([]);
  readonly open=signal(typeof window !== 'undefined' && window.innerWidth >= 1100);
  readonly count=computed(()=>this.lines().reduce((n,l)=>n+l.quantity,0));
  readonly total=computed(()=>this.lines().reduce((n,l)=>n+Math.round(l.toy.price*100)*l.quantity,0)/100);

  add(toy:Toy){
    this.lines.update(lines=>lines.some(l=>l.toy.id===toy.id)
      ? lines.map(l=>l.toy.id===toy.id?{toy,quantity:Math.min(99,l.quantity+1)}:l)
      : [...lines,{toy,quantity:1}]);
    // En móvil, permitir seguir comprando sin abrir el carrito en cada clic.
    if(window.innerWidth>=1100)this.open.set(true);
  }
  change(id:string, delta:number){
    this.lines.update(lines=>lines.map(l=>l.toy.id===id?{...l,quantity:Math.min(99,l.quantity+delta)}:l).filter(l=>l.quantity>0));
  }
  remove(id:string){this.lines.update(lines=>lines.filter(l=>l.toy.id!==id));}
  toggle(){this.open.update(v=>!v);}
  orderUrl(number:string){
    const details=this.lines().map(l=>'- '+l.quantity+' × '+(l.toy.name||l.toy.id)+' ('+l.toy.id+') — S/ '+(Math.round(l.toy.price*100)*l.quantity/100).toFixed(2));
    const message=['Hola, Baúl de Aitana. Quisiera consultar este pedido:',...details,'','Total: S/ '+this.total().toFixed(2),'¿Me confirman disponibilidad y envío?'].join('\n');
    return 'https://wa.me/'+number+'?text='+encodeURIComponent(message);
  }
}
