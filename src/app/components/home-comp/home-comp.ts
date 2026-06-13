import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { ClientesService } from '../../services/clientes-service';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-home-comp',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatChipsModule,
  ],
  templateUrl: './home-comp.html',
  styleUrl: './home-comp.css',
})
export class HomeComp implements OnInit {
  correoLogin = '';

  constructor(
    private clientesService: ClientesService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    if (this.clientesService.isLoggedIn()) {
      this.router.navigate(['/app/dashboard']);
    }
  }

  onLogin(): void {
    if (!this.correoLogin) {
      alert('Ingresa un correo electrónico');
      return;
    }

    this.clientesService.listarClientes().subscribe({
      next: (res: any) => {
        const listaClientes = res.data;

        const usuarioEncontrado = listaClientes.find((c: any) => c.correo === this.correoLogin);

        if (usuarioEncontrado) {
          this.clientesService.setSession(usuarioEncontrado);

          alert(`Hola de nuevo, ${usuarioEncontrado.nombre}`);

          this.router.navigate(['/app/dashboard']);
        } else {
          alert('El correo electrónico no se encuentra registrado');
        }
      },
      error: () => {
        alert('No se pudo conectar con el servidor');
      },
    });
  }
}
