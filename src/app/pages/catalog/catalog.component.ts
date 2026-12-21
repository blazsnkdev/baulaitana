import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CatalogService, errorText } from '../../core/services/catalog.service';
import { Slide } from '../../core/models/toy.model';
import { CatalogCarouselComponent } from '../../shared/components/catalog-carousel/catalog-carousel.component';
import { ImageViewerComponent } from '../../shared/components/image-viewer/image-viewer.component';
import { SiteFooterComponent } from '../../shared/components/site-footer/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header/site-header.component';
@Component({selector:'app-catalog',standalone:true,imports:[CatalogCarouselComponent,ImageViewerComponent,SiteHeaderComponent,SiteFooterComponent],templateUrl:'./catalog.component.html'})
export class CatalogComponent implements OnInit{
 service=inject(CatalogService);slides:Slide[]=[{kind:'cover'}];loading=true;error='';
 @ViewChild('viewer') viewer!:ImageViewerComponent;
 @ViewChild('carousel') carousel!:CatalogCarouselComponent;
 async ngOnInit(){try{const products=await this.service.list();this.slides=[{kind:'cover'},...products.map(toy=>({kind:'product' as const,toy}))];}catch(e){this.error='No pudimos cargar el catálogo. '+errorText(e);}finally{this.loading=false;}}
}
