import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

import { ClientesService } from '../../services/clientes-service';
import { ProductosService } from '../../services/productos-service';
import { CategoriasService } from '../../services/categorias-service';
import { PedidosService } from '../../services/pedidos-service';

@Component({
  selector: 'app-dashboard-comp',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  templateUrl: './dashboard-comp.html'
})
export class DashboardComp implements OnInit {

  private platformId = inject(PLATFORM_ID);

  usuarioLogeado: any;
  categorias: any[] = [];
  productos: any[] = [];
  productosFiltrados: any[] = [];
  carrito: any[] = [];
  historialPedidos: any[] = [];

  idCategoriaSeleccionada = '';
  totalCarrito = 0;

  constructor(
    public authService: ClientesService,
    private prodService: ProductosService,
    private catService: CategoriasService,
    private pedService: PedidosService
  ) {}

  ngOnInit(): void {
    this.usuarioLogeado = this.authService.getSession();

    if (isPlatformBrowser(this.platformId)) {
      this.cargarCategorias();
      this.cargarProductos();
      this.cargarHistorial();
    }
  }

  cargarCategorias() {
    this.catService.listar().subscribe(res => {
      this.categorias = res.data;
    });
  }

  cargarProductos() {
    this.prodService.listar().subscribe(res => {
      this.productos = res.data;
      this.productosFiltrados = res.data;
    });
  }

  cargarHistorial() {
    this.pedService.listarPorCliente(this.usuarioLogeado.idCliente)
      .subscribe(res => this.historialPedidos = res.data);
  }

  filtrarPorCategoria() {
    if (!this.idCategoriaSeleccionada) {
      this.productosFiltrados = this.productos;
    } else {
      this.productosFiltrados = this.productos.filter(
        p => p.categoria?.idCategoria == this.idCategoriaSeleccionada
      );
    }
  }

  agregarAlCarrito(prod: any) {
    const item = this.carrito.find(x => x.idProducto === prod.idProducto);

    if (item) {
      if (item.cantidad >= prod.stock) {
        alert('Sin stock');
        return;
      }
      item.cantidad++;
    } else {
      this.carrito.push({ ...prod, cantidad: 1 });
    }

    this.calcularTotal();
  }

  calcularTotal() {
    this.totalCarrito = this.carrito.reduce(
      (a, b) => a + b.precio * b.cantidad, 0
    );
  }

  eliminarDelCarrito(id: number) {
    this.carrito = this.carrito.filter(x => x.idProducto !== id);
    this.calcularTotal();
  }

  hacerPedido() {
    if (!this.carrito.length) return;

    if (!confirm(`Confirmar pedido por $${this.totalCarrito}?`)) return;

    const request = {
      idCliente: this.usuarioLogeado.idCliente,
      productos: this.carrito.map(x => ({
        idProducto: x.idProducto,
        cantidad: x.cantidad
      }))
    };

    this.pedService.generarPedido(request).subscribe(() => {
      alert('Pedido enviado a cocina');
      this.carrito = [];
      this.totalCarrito = 0;
      this.cargarHistorial();
      this.cargarProductos();
    });
  }

  repetirPedido(ped: any) {
    this.carrito = ped.detalles.map((d: any) => ({
      idProducto: d.idProducto,
      nombre: d.nombreProducto,
      precio: d.precioUnitario,
      cantidad: d.cantidad
    }));

    this.calcularTotal();
    alert('Pedido cargado');
  }
}
