import { ChangeDetectorRef, Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoriasService } from '../../services/categorias-service';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-categorias-comp',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule
  ],
  templateUrl: './categorias-comp.html',
  styleUrl: './categorias-comp.css'
})
export class CategoriasComp implements OnInit {

  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  categorias: any[] = [];

  displayedColumns: string[] = [
    'idCategoria',
    'nombre',
    'descripcion',
    'acciones'
  ];

  categoriaForm = {
    idCategoria: null,
    nombre: '',
    descripcion: '',
    estado: 1
  };

  editando = false;

  constructor(private catService: CategoriasService) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.listar();
    }
  }

  listar(): void {
    this.catService.listar().subscribe({
      next: (res: any) => {
        this.categorias = res.data;
        this.cdr.detectChanges();
      },
      error: () => {
        alert('Error al listar categorías');
      }
    });
  }

  onSubmit(): void {

    if (this.editando && this.categoriaForm.idCategoria) {

      this.catService.actualizar(
        this.categoriaForm.idCategoria,
        this.categoriaForm
      ).subscribe({
        next: (res: any) => {
          alert(res.mensaje);
          this.limpiarForm();
          this.listar();
        },
        error: () => {
          alert('No se pudo actualizar la categoría');
        }
      });

    } else {

      this.catService.guardar(this.categoriaForm).subscribe({
        next: (res: any) => {
          alert(res.mensaje);
          this.limpiarForm();
          this.listar();
        },
        error: () => {
          alert('No se pudo registrar la categoría');
        }
      });

    }
  }

  seleccionarEditar(cat: any): void {
    this.categoriaForm = { ...cat };
    this.editando = true;
    this.cdr.detectChanges();
  }

  eliminar(id: number): void {

    const confirmar = confirm(
      '¿Eliminar categoría?\n\nAsegúrate de que no tenga productos asociados.'
    );

    if (!confirmar) {
      return;
    }

    this.catService.eliminar(id).subscribe({
      next: (res: any) => {
        alert(res.mensaje);
        this.listar();
      },
      error: () => {
        alert('No se pudo eliminar la categoría');
      }
    });
  }

  limpiarForm(): void {
    this.categoriaForm = {
      idCategoria: null,
      nombre: '',
      descripcion: '',
      estado: 1
    };

    this.editando = false;
    this.cdr.detectChanges();
  }
}
