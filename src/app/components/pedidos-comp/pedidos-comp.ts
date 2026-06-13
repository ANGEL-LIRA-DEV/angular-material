import { ChangeDetectorRef, Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, DatePipe, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PedidosService } from '../../services/pedidos-service';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-pedidos-comp',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DatePipe,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
  ],
  templateUrl: './pedidos-comp.html',
  styleUrl: './pedidos-comp.css',
})
export class PedidosComp implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);
  private pedidosService = inject(PedidosService);

  pedidosExistentes: any[] = [];
  pedidosFiltrados: any[] = [];

  filtroEstadoSeleccionado = 'TODOS';
  busquedaId: number | null = null;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarMonitoreoGlobal();
    }
  }

  cargarMonitoreoGlobal(): void {
    if (this.filtroEstadoSeleccionado === 'TODOS') {
      this.pedidosService.listarTodos().subscribe({
        next: (res: any) => {
          this.pedidosExistentes = res.data;
          this.pedidosFiltrados = res.data;
          this.cdr.detectChanges();
        },
        error: () => {
          alert('Error al cargar pedidos');
        },
      });
    } else {
      const estadoNumerico = parseInt(this.filtroEstadoSeleccionado);

      this.pedidosService.listarPorEstado(estadoNumerico).subscribe({
        next: (res: any) => {
          this.pedidosExistentes = res.data;
          this.pedidosFiltrados = res.data;
          this.cdr.detectChanges();
        },
        error: () => {
          alert('Error al filtrar pedidos');
        },
      });
    }
  }

  cambiarFiltroEstado(nuevoEstado: string): void {
    this.filtroEstadoSeleccionado = nuevoEstado;
    this.busquedaId = null;
    this.cargarMonitoreoGlobal();
  }

  buscarPorId(): void {
    if (!this.busquedaId) {
      this.pedidosFiltrados = this.pedidosExistentes;
      this.cdr.detectChanges();
      return;
    }

    this.pedidosFiltrados = this.pedidosExistentes.filter((p) => p.idPedido === this.busquedaId);

    this.cdr.detectChanges();
  }

  cancelarOrden(idPedido: number): void {
    const confirmar = confirm('¿Cancelar este pedido permanentemente?');

    if (!confirmar) {
      return;
    }

    this.pedidosService.cancelarPedido(idPedido).subscribe({
      next: () => {
        alert('El estado del pedido cambió a inactivo');

        this.cargarMonitoreoGlobal();
      },
      error: () => {
        alert('No se pudo dar de baja el pedido');
      },
    });
  }
}
