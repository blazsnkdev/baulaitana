import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { LucideAngularModule, ChevronLeft, ChevronRight, X } from 'lucide-angular';
import { Slide } from '../../../core/models/toy.model';
import { ProductCardComponent } from '../product-card/product-card.component';
@Component({selector:'app-image-viewer',standalone:true,imports:[ProductCardComponent,LucideAngularModule],templateUrl:'./image-viewer.component.html',styleUrl:'./image-viewer.component.css'})
export class ImageViewerComponent {
 @Input({required:true}) slides:Slide[]=[];
 @Output() selected=new EventEmitter<number>();
 @ViewChild('dialog') dialog!:ElementRef<HTMLDialogElement>;
 index=0;left=ChevronLeft;right=ChevronRight;cross=X;startX=0;startY=0;
 get slide(){return this.slides[this.index];}
 open(index:number){if(!this.slides[index])return;this.index=index;this.dialog.nativeElement.showModal();}
 close(){this.dialog.nativeElement.close();}
 change(delta:number){const next=this.index+delta;if(next<0||next>=this.slides.length)return;this.index=next;this.selected.emit(next);}
 key(e:KeyboardEvent){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.change(e.key==='ArrowLeft'?-1:1);}}
 touchStart(e:TouchEvent){this.startX=e.changedTouches[0].clientX;this.startY=e.changedTouches[0].clientY;}
 touchEnd(e:TouchEvent){const t=e.changedTouches[0],dx=t.clientX-this.startX,dy=t.clientY-this.startY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy))this.change(dx<0?1:-1);}
 backdrop(e:MouseEvent){if(e.target===this.dialog.nativeElement)this.close();}
}
