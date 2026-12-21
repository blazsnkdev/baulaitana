import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app/app.component';
bootstrapApplication(AppComponent,{providers:[provideRouter([
 {path:'',loadComponent:()=>import('./app/pages/catalog/catalog.component').then(m=>m.CatalogComponent)},
 {path:'admin',loadComponent:()=>import('./app/pages/admin/admin.component').then(m=>m.AdminComponent)},
 {path:'**',redirectTo:''}
])]}).catch(console.error);
