import { Component, OnInit, OnDestroy, ElementRef, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService, errorText } from '../../core/services/catalog.service';
import { Toy, Draft, Slide, CatalogCategory } from '../../core/models/toy.model';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { RouterLink } from '@angular/router';

function blank(): Draft { return { id: '', price: 0, image_path: '', name: null, category_id: null }; }
type NoticeKind = 'success' | 'error' | 'warning' | 'confirm';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, ProductCardComponent, RouterLink],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit, OnDestroy {
  service = inject(CatalogService);
  password = ''; showPassword = false; busy = true; allowed = false;
  initializing = true; loadingImage = false; dragging = false;
  toys: Toy[] = []; categories: CatalogCategory[] = [];
  newCategory = ''; showCategory = false; draft = blank(); editing = false;
  file: File | null = null; previewUrl = '';
  search = ''; categoryFilter = ''; sort = 'name';
  noticeKind: NoticeKind = 'success'; noticeTitle = ''; noticeText = '';
  pendingDelete: Toy | null = null;
  fieldErrors: Record<string, string> = {};
  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;
  @ViewChild('editorDialog', { static: true }) editorDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('noticeDialog', { static: true }) noticeDialog!: ElementRef<HTMLDialogElement>;

  get hasPreview() { return !!(this.previewUrl || this.draft.image_path); }
  get previewSlide(): Slide {
    return { kind: 'product', toy: { ...this.draft, id: this.draft.id || 'NUEVO',
      price: Math.max(0, Number(this.draft.price) || 0), image_mode: 'full' } };
  }
  get filteredToys(): Toy[] {
    const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const q = normalize(this.search);
    const result = this.toys.filter(p =>
      (!this.categoryFilter || p.category_id === this.categoryFilter) &&
      (!q || normalize([p.id, p.name || '', this.categoryName(p.category_id)].join(' ')).includes(q)));
    return result.sort((a,b) => this.sort === 'price-asc' ? a.price-b.price :
      this.sort === 'price-desc' ? b.price-a.price : (a.name || a.id).localeCompare(b.name || b.id, 'es'));
  }

  notify(kind: NoticeKind, title: string, message: string) {
    this.noticeKind = kind; this.noticeTitle = title; this.noticeText = message;
    const dialog = this.noticeDialog?.nativeElement;
    if (dialog && !dialog.open) dialog.showModal();
  }
  dismissNotice() { this.pendingDelete = null; this.noticeDialog.nativeElement.close(); }
  cancelNotice(e: Event) { e.preventDefault(); this.dismissNotice(); }

  async ngOnInit() {
    if (!this.service.configured || !this.service.adminEmail) {
      this.busy = false; this.initializing = false; return;
    }
    try {
      const { data, error } = await this.service.client.auth.getSession();
      if (error) throw error;
      if (data.session) await this.authorize();
    } catch (e) { this.notify('error', 'No se pudo iniciar', errorText(e)); }
    finally { this.busy = false; this.initializing = false; }
  }
  ngOnDestroy() { this.clearFile(); }

  async authorize() {
    this.allowed = await this.service.adminAllowed();
    if (!this.allowed) {
      await this.service.client.auth.signOut();
      throw new Error('Acceso no autorizado.');
    }
    await this.reload();
  }
  async login() {
    if (this.busy) return;
    if (!this.password.trim()) {
      this.notify('warning', 'Completa la contraseña', 'Ingresa tu contraseña antes de continuar.'); return;
    }
    this.busy = true;
    try {
      await this.service.login(this.password);
      this.password = ''; this.showPassword = false;
      await this.authorize();
      this.notify('success', '¡Bienvenido!', 'Has iniciado sesión correctamente.');
    } catch (e) {
      this.allowed = false;
      this.notify('error', 'No se pudo ingresar', errorText(e));
    } finally { this.busy = false; }
  }
  async logout() {
    if (this.busy) return;
    this.busy = true;
    try {
      const { error } = await this.service.client.auth.signOut();
      if (error) throw error;
      this.allowed = false; this.password = ''; this.showPassword = false;
      this.toys = []; this.categories = []; this.search = ''; this.categoryFilter = '';
      this.reset();
    } catch (e) { this.notify('error', 'Error al cerrar sesión', errorText(e)); }
    finally { this.busy = false; }
  }
  async reload() {
    [this.toys, this.categories] = await Promise.all([this.service.list(true), this.service.categories()]);
  }
  categoryName(id: string | null) {
    return this.categories.find(c => c.id === id)?.name || 'Sin categoría';
  }
  clearFilters() { this.search = ''; this.categoryFilter = ''; this.sort = 'name'; }

  openNew() {
    if (this.busy) return;
    this.reset();
    this.editorDialog.nativeElement.showModal();
  }
  edit(p: Toy) {
    if (this.busy) return;
    this.reset();
    this.draft = { id: p.id, price: p.price, image_path: p.image_path, name: p.name, category_id: p.category_id };
    this.editing = true;
    this.editorDialog.nativeElement.showModal();
  }
  closeEditor() {
    if (this.busy) return;
    this.editorDialog.nativeElement.close(); this.reset();
  }
  cancelEditor(e: Event) { e.preventDefault(); this.closeEditor(); }
  reset() {
    this.clearFile(); this.draft = blank(); this.editing = false; this.fieldErrors = {};
    this.newCategory = ''; this.showCategory = false; this.dragging = false;
  }
  clearFile() {
    if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
    this.previewUrl = ''; this.file = null;
    if (this.fileInput) this.fileInput.nativeElement.value = '';
  }
  clearError(key: string) { delete this.fieldErrors[key]; }

  async createCategory() {
    if (this.busy) return;
    const name = this.newCategory.trim();
    const id = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!id || name.length > 80) {
      this.notify('warning', 'Categoría inválida', 'Escribe un nombre válido de hasta 80 caracteres.'); return;
    }
    if (this.categories.some(c => c.id === id)) {
      this.notify('warning', 'Categoría existente', 'Esta categoría ya está registrada. Selecciónala en la lista.'); return;
    }
    this.busy = true;
    try {
      await this.service.addCategory({ id, name, sort_order: Math.max(0, ...this.categories.map(c => c.sort_order)) + 10 });
      this.categories = await this.service.categories();
      this.draft.category_id = id; this.newCategory = ''; this.showCategory = false;
      this.clearError('category');
      this.notify('success', 'Categoría creada', 'La nueva categoría ya está disponible.');
    } catch (e) { this.notify('error', 'No se pudo crear la categoría', errorText(e)); }
    finally { this.busy = false; }
  }
  choose(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.selectFile(file);
    input.value = '';
  }
  dragOver(e: DragEvent) { e.preventDefault(); if (!this.busy) this.dragging = true; }
  dragLeave(e: DragEvent) { e.preventDefault(); this.dragging = false; }
  drop(e: DragEvent) {
    e.preventDefault(); this.dragging = false;
    if (this.busy) return;
    const file = e.dataTransfer?.files[0];
    if (file) this.selectFile(file);
  }
  selectFile(file: File) {
    if (this.busy) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size === 0 || file.size > 3*1024*1024) {
      this.notify('warning', 'Imagen inválida', 'Selecciona una imagen JPG, PNG o WEBP de hasta 3 MB.');
      return;
    }
    this.clearFile(); this.file = file; this.previewUrl = URL.createObjectURL(file);
    this.clearError('image');
  }
  get fileSize() { return this.file ? (this.file.size / 1024 / 1024).toFixed(2) + ' MB' : ''; }

  validate(): boolean {
    const errors: Record<string, string> = {};
    const id = this.draft.id.trim().toUpperCase();
    const name = this.draft.name?.trim() || '';
    const price = Number(this.draft.price);
    if (!/^[A-Z0-9][A-Z0-9_-]{0,59}$/.test(id)) errors['id'] = 'Usa letras, números, guiones o guiones bajos (máximo 60).';
    else if (!this.editing && this.toys.some(p => p.id.toUpperCase() === id)) errors['id'] = 'Este código ya está registrado.';
    if (!name || name.length > 120) errors['name'] = 'Escribe un nombre de hasta 120 caracteres.';
    if (!this.draft.category_id || !this.categories.some(c => c.id === this.draft.category_id)) errors['category'] = 'Selecciona una categoría.';
    if (!Number.isFinite(price) || price < 0.01 || price > 999999.99 || Math.abs(price*100 - Math.round(price*100)) > 0.00001)
      errors['price'] = 'Ingresa un precio entre S/ 0.01 y S/ 999,999.99 con máximo dos decimales.';
    if (!this.file && !this.draft.image_path) errors['image'] = 'Selecciona una imagen del producto.';
    this.fieldErrors = errors;
    return Object.keys(errors).length === 0;
  }
  async save() {
    if (this.busy) return;
    if (!this.validate()) {
      this.notify('warning', 'Revisa el formulario', Object.values(this.fieldErrors)[0] +
        ' Corrige los campos marcados antes de guardar.'); return;
    }
    this.busy = true;
    const previous = this.draft.image_path;
    const wasEditing = this.editing;
    try {
      const p: Draft = { ...this.draft, id: this.draft.id.trim().toUpperCase(),
        name: this.draft.name!.trim(), price: Number(this.draft.price) };
      if (this.file) {
        this.loadingImage = true;
        try { p.image_path = await this.service.upload(this.file); }
        finally { this.loadingImage = false; }
      }
      await this.service.save(p, wasEditing);
      this.editorDialog.nativeElement.close(); this.reset();
      let extra = '';
      if (previous && previous !== p.image_path) {
        try { await this.service.removeImage(previous); }
        catch { extra += ' No se pudo limpiar el archivo anterior en Storage.'; }
      }
      try { await this.reload(); }
      catch { extra += ' No se pudo actualizar el listado. Recarga la página.'; }
      this.notify(extra ? 'warning' : 'success', wasEditing ? 'Producto actualizado' : 'Producto registrado',
        'Los cambios se guardaron correctamente.' + extra);
    } catch (e) { this.notify('error', 'No se pudo guardar', errorText(e)); }
    finally { this.busy = false; this.loadingImage = false; }
  }

  remove(p: Toy) {
    if (this.busy) return;
    this.pendingDelete = p;
    this.notify('confirm', '¿Eliminar producto?', 'Se eliminará "' + (p.name || p.id) + '" del catálogo. Esta acción no se puede deshacer.');
  }
  async confirmDelete() {
    const p = this.pendingDelete;
    if (!p || this.busy) return;
    this.dismissNotice(); this.busy = true;
    try {
      await this.service.remove(p.id);
      let extra = '';
      try { await this.service.removeImage(p.image_path); }
      catch { extra += ' No se pudo limpiar el archivo en Storage.'; }
      try { await this.reload(); }
      catch { extra += ' Recarga la página para actualizar el catálogo.'; }
      this.notify(extra ? 'warning' : 'success', 'Producto eliminado', 'Se eliminó correctamente.' + extra);
    } catch (e) { this.notify('error', 'No se pudo eliminar', errorText(e)); }
    finally { this.busy = false; }
  }
}
