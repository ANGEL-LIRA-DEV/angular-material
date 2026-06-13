import { ChangeDetectorRef, Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, DatePipe, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientesService } from '../../services/clientes-service';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-clientes-comp',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DatePipe,
    MatCardModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './clientes-comp.html',
  styleUrl: './clientes-comp.css'
})
export class ClientesComp implements OnInit {

  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  clientes: any[] = [];

  busquedaId: number | null = null;

  clienteSeleccionado: any = null;

  displayedColumns: string[] = [
    'idCliente',
    'nombre',
    'telefono',
    'correo',
    'fechaRegistro',
    'acciones'
  ];

  constructor(
    private clientesService: ClientesService
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarTodos();
    }
  }

  cargarTodos(): void {
    this.clientesService.listarClientes().subscribe({
      next: (res: any) => {
        this.clientes = res.data;
        this.cdr.detectChanges();
      },
      error: () => {
        alert('Error al cargar clientes');
      }
    });
  }

  buscarPorId(): void {

    if (!this.busquedaId) {
      this.cargarTodos();
      return;
    }

    this.clientesService.listarClientes().subscribe({
      next: (res: any) => {

        const encontrado = res.data.find(
          (c: any) => c.idCliente === this.busquedaId
        );

        if (encontrado) {
          this.clientes = [encontrado];
        } else {
          alert('No hay ningún cliente con ese ID');
        }

        this.cdr.detectChanges();
      },
      error: () => {
        alert('Error durante la búsqueda');
      }
    });
  }

  activarEdicion(cliente: any): void {
    this.clienteSeleccionado = { ...cliente };
    this.cdr.detectChanges();
  }

  guardarCambios(): void {

    this.clientesService
      .registrarCliente(this.clienteSeleccionado)
      .subscribe({
        next: () => {

          alert('Datos modificados correctamente');

          this.clienteSeleccionado = null;

          this.cargarTodos();
        },
        error: () => {
          alert('No se pudieron guardar los cambios');
        }
      });
  }

  cancelarEdicion(): void {
    this.clienteSeleccionado = null;
  }

  eliminarCliente(id: number): void {

    const confirmar = confirm(
      '¿Eliminar cliente permanentemente?'
    );

    if (!confirmar) {
      return;
    }

    this.clientesService
      .eliminarPedidoDefinitivo(id)
      .subscribe({
        next: () => {

          alert('Cliente eliminado');

          this.cargarTodos();
        },
        error: () => {
          alert(
            'No se pudo eliminar el cliente. Verifique si tiene pedidos asociados.'
          );
        }
      });
  }
}
