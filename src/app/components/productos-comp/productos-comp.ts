import { ChangeDetectorRef, Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ProductosService } from '../../services/productos-service';
import { CategoriasService } from '../../services/categorias-service';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-productos-comp',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './productos-comp.html',
  styleUrl: './productos-comp.css',
})
export class ProductosComp implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);
  private dialog = inject(MatDialog);

  productos: any[] = [];
  categorias: any[] = [];

  productoForm: any = {
    idProducto: null,
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0,
    urlImagen: '',
    categoria: { idCategoria: null },
  };

  editando = false;

  constructor(
    private prodService: ProductosService,
    private catService: CategoriasService,
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.listarProductos();
      this.cargarCategorias();
    }
  }

  listarProductos(): void {
    this.prodService.listar().subscribe({
      next: (res: any) => {
        this.productos = res.data;
        this.cdr.detectChanges();
      },
      error: () => alert('Error al listar productos'),
    });
  }

  cargarCategorias(): void {
    this.catService.listar().subscribe({
      next: (res: any) => {
        this.categorias = res.data;
        this.cdr.detectChanges();
      },
      error: () => alert('Error al cargar categorías'),
    });
  }

  onSubmit(): void {
    if (this.editando) {
      this.prodService.actualizar(this.productoForm.idProducto, this.productoForm).subscribe({
        next: (res: any) => {
          alert(res.mensaje);
          this.limpiarForm();
          this.listarProductos();
        },
        error: () => alert('Error al actualizar producto'),
      });
    } else {
      this.prodService.guardar(this.productoForm).subscribe({
        next: (res: any) => {
          alert(res.mensaje);
          this.limpiarForm();
          this.listarProductos();
        },
        error: () => alert('Error al guardar producto'),
      });
    }
  }

  cambiarStock(id: number, stockActual: number): void {
    const nuevoStock = prompt('Nuevo stock:', stockActual.toString());

    if (nuevoStock === null) return;

    this.prodService.actualizarStock(id, parseInt(nuevoStock)).subscribe({
      next: (res: any) => {
        alert(res.mensaje);
        this.listarProductos();
      },
      error: () => alert('Error al actualizar stock'),
    });
  }

  seleccionarEditar(prod: any): void {
    this.productoForm = { ...prod };

    if (!this.productoForm.categoria) {
      this.productoForm.categoria = { idCategoria: null };
    }

    this.editando = true;
    this.cdr.detectChanges();
  }

  eliminar(id: number): void {
    const confirmar = confirm('¿Eliminar producto?');

    if (!confirmar) return;

    this.prodService.eliminar(id).subscribe({
      next: (res: any) => {
        alert(res.mensaje);
        this.listarProductos();
      },
      error: () => alert('Error al eliminar producto'),
    });
  }

  limpiarForm(): void {
    this.productoForm = {
      idProducto: null,
      nombre: '',
      descripcion: '',
      precio: 0,
      stock: 0,
      urlImagen: '',
      categoria: { idCategoria: null },
    };

    this.editando = false;
    this.cdr.detectChanges();
  }
}
