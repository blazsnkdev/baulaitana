import { Component, OnInit, OnDestroy, ElementRef, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService, errorText } from '../../core/services/catalog.service';
import { Toy, Draft, Slide, CatalogCategory } from '../../core/models/toy.model';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { RouterLink } from '@angular/router';

function blank(): Draft { return {id:'',price:0,image_path:'',name:null,category_id:null}; }

@Component({
  selector:'app-admin', standalone:true,
  imports:[FormsModule,ProductCardComponent,RouterLink],
  templateUrl:'./admin.component.html'
})
export class AdminComponent implements OnInit, OnDestroy {
  service=inject(CatalogService);
  password='';busy=true;allowed=false;message='';error='';
  toys:Toy[]=[];categories:CatalogCategory[]=[];newCategory='';draft=blank();editing=false;file:File|null=null;previewUrl='';

  @ViewChild('fileInput') fileInput?:ElementRef<HTMLInputElement>;

  get hasPreview(){return !!(this.previewUrl||this.draft.image_path);}
  get previewSlide():Slide{
    return {kind:'product',toy:{...this.draft,id:this.draft.id||'NUEVO',price:Math.max(0,Number(this.draft.price)||0),image_mode:'full'}};
  }

  clearFile(){
    if(this.previewUrl)URL.revokeObjectURL(this.previewUrl);
    this.previewUrl='';this.file=null;
    if(this.fileInput)this.fileInput.nativeElement.value='';
  }

  ngOnDestroy(){this.clearFile();}

  async ngOnInit(){
    if(!this.service.configured){this.busy=false;return;}
    try{
      const {data,error}=await this.service.client.auth.getSession();
      if(error)throw error;
      if(data.session)await this.authorize();
    }catch(e){this.error=errorText(e);}
    finally{this.busy=false;}
  }

  async authorize(){
    this.allowed=await this.service.adminAllowed();
    if(!this.allowed){
      await this.service.client.auth.signOut();
      throw new Error('Acceso no autorizado.');
    }
    await this.reload();
  }

  async login(){
    this.busy=true;this.error='';
    try{await this.service.login(this.password);this.password='';await this.authorize();}
    catch(e){this.allowed=false;this.error=errorText(e);}
    finally{this.busy=false;}
  }

  async logout(){
    const {error}=await this.service.client.auth.signOut();
    if(error){this.error=error.message;return;}
    this.allowed=false;this.toys=[];this.reset();this.message='';
  }

  async reload(){[this.toys,this.categories]=await Promise.all([this.service.list(true),this.service.categories()]);}

  categoryName(id:string|null){return this.categories.find(c=>c.id===id)?.name || 'Sin categoría';}

  async createCategory(){
    if(this.busy)return;
    const name=this.newCategory.trim();
    const id=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    if(!id||name.length>80){this.error='Ingresa una categoría válida.';return;}
    this.busy=true;this.error='';this.message='';
    try{await this.service.addCategory({id,name,sort_order:Math.max(0,...this.categories.map(c=>c.sort_order))+10});this.categories=await this.service.categories();this.draft.category_id=id;this.newCategory='';this.message='Categoría creada.';}
    catch(e){this.error=errorText(e);}finally{this.busy=false;}
  }

  edit(p:Toy){
    this.clearFile();this.draft={id:p.id,price:p.price,image_path:p.image_path,name:p.name,category_id:p.category_id};
    this.editing=true;this.message='';this.error='';
  }

  reset(){this.clearFile();this.draft=blank();this.editing=false;}

  choose(e:Event){
    const input=e.target as HTMLInputElement,file=input.files?.[0]||null;
    if(this.previewUrl)URL.revokeObjectURL(this.previewUrl);
    this.file=null;this.previewUrl='';this.error='';
    if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>3*1024*1024){
      this.error='Selecciona JPG, PNG o WEBP de máximo 3 MB.';input.value='';return;
    }
    this.file=file;this.previewUrl=URL.createObjectURL(file);
  }

  async save(){
    if(this.busy)return;
    this.busy=true;this.error='';this.message='';
    const previous=this.draft.image_path;
    try{
      const p:Draft={...this.draft,id:this.draft.id.trim().toUpperCase()};
      if(!/^[A-Z0-9][A-Z0-9_-]{0,59}$/.test(p.id)){
        throw new Error('El ID debe contener letras, números, guiones o guiones bajos, hasta 60 caracteres.');
      }
      if(!Number.isFinite(p.price)||p.price<=0||p.price>999999.99)throw new Error('Ingresa un precio mayor a cero.');
      p.name=p.name?.trim() || null;
      if(!p.name)throw new Error('Ingresa el nombre del juguete.');
      if(!p.category_id)throw new Error('Selecciona una categoría.');
      if(this.file)p.image_path=await this.service.upload(this.file);
      if(!p.image_path)throw new Error('Sube una imagen del juguete.');
      await this.service.save(p,this.editing);
      this.reset();
      this.message='Producto guardado.';
      if(previous&&previous!==p.image_path){
        try{await this.service.removeImage(previous);}
        catch{this.message+=' No se pudo limpiar el archivo anterior; revísalo en Storage.';}
      }
      await this.reload();
    }catch(e){this.error=errorText(e);}
    finally{this.busy=false;}
  }

  async remove(p:Toy){
    if(!window.confirm('¿Eliminar el juguete '+p.id+' del catálogo?'))return;
    this.busy=true;this.error='';this.message='';
    try{
      await this.service.remove(p.id);
      if(this.draft.id===p.id)this.reset();
      this.message='Producto eliminado.';
      try{await this.service.removeImage(p.image_path);}
      catch{this.message+=' No se pudo limpiar el archivo; revísalo en Storage.';}
      await this.reload();
    }catch(e){this.error=errorText(e);}
    finally{this.busy=false;}
  }
}
