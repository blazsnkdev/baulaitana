import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Search, ShoppingCart, Trash2, X, MessageCircle } from 'lucide-angular';
import { CatalogService, errorText } from '../../core/services/catalog.service';
import { CartService } from '../../core/services/cart.service';
import { CatalogCategory, Slide, Toy } from '../../core/models/toy.model';
import { ImageViewerComponent } from '../../shared/components/image-viewer/image-viewer.component';
import { SiteFooterComponent } from '../../shared/components/site-footer/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header/site-header.component';

@Component({selector:'app-catalog',standalone:true,
 imports:[FormsModule,LucideAngularModule,ImageViewerComponent,SiteHeaderComponent,SiteFooterComponent],
 templateUrl:'./catalog.component.html',styleUrl:'./catalog.component.css'})
export class CatalogComponent implements OnInit {
 service=inject(CatalogService);
 cart=inject(CartService);
 products:Toy[]=[]; categories:CatalogCategory[]=[];
 loading=true;error='';search='';category='';priceRange='';
 searchIcon=Search;cartIcon=ShoppingCart;trash=Trash2;cross=X;message=MessageCircle;
 @ViewChild('viewer') viewer!:ImageViewerComponent;
 async ngOnInit(){
  try{[this.products,this.categories]=await Promise.all([this.service.list(),this.service.categories()]);}
  catch(e){this.error='No pudimos cargar el catálogo. '+errorText(e);}
  finally{this.loading=false;}
 }
 normalize(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
 get availableCategories(){
   const groups=[...this.categories];
   if(this.products.some(p=>!p.category_id||!groups.some(c=>c.id===p.category_id)))groups.push({id:'__uncategorized',name:'Sin categoría',sort_order:999999});
   return groups;
 }
 get filtered(){
  const q=this.normalize(this.search);
  return this.products.filter(p=>{
   const id=this.categories.some(c=>c.id===p.category_id)?p.category_id:'__uncategorized';
   const inRange=this.priceRange==='under50'?p.price<50:this.priceRange==='50to100'?p.price>=50&&p.price<=100:this.priceRange==='over100'?p.price>100:true;
   return (!this.category||id===this.category)&&inRange&&(!q||this.normalize((p.name||'')+' '+p.id).includes(q));
  });
 }
 get groups(){
  const products=this.filtered;
  return this.availableCategories.filter(c=>!this.category||c.id===this.category)
   .map(c=>({...c,products:products.filter(p=>c.id==='__uncategorized'?(!p.category_id||!this.categories.some(x=>x.id===p.category_id)):p.category_id===c.id)}))
   .filter(c=>c.products.length>0);
 }
 get slides():Slide[]{return this.filtered.map(toy=>({kind:'product',toy}));}
 private drag: {track:HTMLElement; pointerId:number; startX:number; startScroll:number; moved:boolean}|null=null;
 private blockedImageClickUntil=0;

 zoom(p:Toy){
  if(Date.now()<this.blockedImageClickUntil)return;
  this.viewer.open(this.filtered.findIndex(x=>x.id===p.id));
 }

 dragStart(event:PointerEvent,track:HTMLElement){
  // Las pantallas táctiles usan el desplazamiento nativo.
  if(event.pointerType!=='mouse'||event.button!==0||track.scrollWidth<=track.clientWidth)return;
  if(event.target instanceof Element&&event.target.closest('.add-cart'))return;
  this.drag={track,pointerId:event.pointerId,startX:event.clientX,startScroll:track.scrollLeft,moved:false};
 }

 dragMove(event:PointerEvent){
  const d=this.drag;
  if(!d||d.pointerId!==event.pointerId)return;
  const dx=event.clientX-d.startX;
  if(!d.moved&&Math.abs(dx)<6)return;
  if(!d.moved){
   d.moved=true;
   d.track.classList.add('is-dragging');
   d.track.setPointerCapture(event.pointerId);
  }
  event.preventDefault();
  d.track.scrollLeft=d.startScroll-dx;
 }

 dragEnd(event:PointerEvent){
  const d=this.drag;
  if(!d||d.pointerId!==event.pointerId)return;
  this.drag=null;
  if(d.moved)this.blockedImageClickUntil=Date.now()+250;
  d.track.classList.remove('is-dragging');
  if(d.track.hasPointerCapture(event.pointerId))d.track.releasePointerCapture(event.pointerId);
 }

 dragLeave(event:PointerEvent){
  if(this.drag&&!this.drag.moved)this.dragEnd(event);
 }

 clear(){this.search='';this.category='';this.priceRange='';}
}
