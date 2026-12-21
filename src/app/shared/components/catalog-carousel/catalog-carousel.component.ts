import { AfterViewInit, OnInit, Component, ElementRef, EventEmitter, Input, NgZone, OnDestroy, Output, ViewChild, inject } from '@angular/core';
import EmblaCarousel, { EmblaCarouselType } from 'embla-carousel';
import { LucideAngularModule, ChevronLeft, ChevronRight } from 'lucide-angular';
import { Slide } from '../../../core/models/toy.model';
import { ProductCardComponent } from '../product-card/product-card.component';
@Component({selector:'app-catalog-carousel',standalone:true,imports:[ProductCardComponent,LucideAngularModule],templateUrl:'./catalog-carousel.component.html',styleUrl:'./catalog-carousel.component.css'})
export class CatalogCarouselComponent implements OnInit,AfterViewInit,OnDestroy {
 @Input({required:true}) slides:Slide[]=[];
 @Output() open=new EventEmitter<number>();
 @ViewChild('viewport') viewport!:ElementRef<HTMLElement>;
 api?:EmblaCarouselType;
 active=0; canPrev=false;canNext=false;left=ChevronLeft;right=ChevronRight;private zone=inject(NgZone);
 ngOnInit(){this.active=this.slides.length>1?1:0;this.canPrev=this.active>0;this.canNext=this.active<this.slides.length-1;}
 ngAfterViewInit(){
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.api=EmblaCarousel(this.viewport.nativeElement,{align:'center',containScroll:false,loop:false,duration:reduce?0:30,startIndex:this.slides.length>1?1:0,dragFree:false,skipSnaps:false});
  this.api.on('select',this.update).on('reInit',this.update);
  this.update();
 }
 update=()=>this.zone.run(()=>{if(!this.api)return;this.active=this.api.selectedScrollSnap();this.canPrev=this.api.canScrollPrev();this.canNext=this.api.canScrollNext();});
 select(i:number){this.api?.scrollTo(i);}
 prev(){this.api?.scrollPrev();}
 next(){this.api?.scrollNext();}
 activate(i:number){if(i===this.active)this.open.emit(i);else this.select(i);}
 ngOnDestroy(){this.api?.destroy();}
 key(e:KeyboardEvent){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.key==='ArrowLeft'?this.prev():this.next();}}
}
