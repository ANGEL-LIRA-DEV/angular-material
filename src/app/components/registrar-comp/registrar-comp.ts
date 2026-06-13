import { ChangeDetectorRef, Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ClientesService } from '../../services/clientes-service';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-registrar-comp',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  templateUrl: './registrar-comp.html',
})
export class RegistrarComp implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);
  private clientesService = inject(ClientesService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  clienteForm = {
    nombre: '',
    apellido: '',
    telefono: '',
    correo: '',
  };

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      if (this.clientesService.isLoggedIn()) {
        this.router.navigate(['/app/dashboard']);
      }
    }
  }

  onRegister(): void {
    if (!this.clienteForm.nombre || !this.clienteForm.correo) {
      this.snackBar.open('Completa los campos obligatorios', 'Cerrar', {
        duration: 3000,
      });
      return;
    }

    this.clientesService.registrarCliente(this.clienteForm).subscribe({
      next: () => {
        this.snackBar.open('Registro exitoso 🎉', 'OK', {
          duration: 3000,
        });

        this.router.navigate(['/app/home']);
      },
      error: () => {
        this.snackBar.open('Error al registrar usuario', 'Cerrar', {
          duration: 3000,
        });
      },
    });
  }
}
