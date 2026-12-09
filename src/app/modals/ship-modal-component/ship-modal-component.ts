import { Component, OnInit, ViewChild, ElementRef, OnDestroy, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ModuleStateService } from '../../services/module-state.service';
import { Subscription } from 'rxjs';
import { CockpitScreenFrameComponent } from "../../components/cockpit-screen-frame/cockpit-screen-frame";
import { ModalService } from "../../services/modal.service";

@Component({
  selector: 'app-ship-modal-component',
  standalone: true,
  imports: [CommonModule, CockpitScreenFrameComponent],
  templateUrl: './ship-modal-component.html',
  styleUrl: './ship-modal-component.scss',
})
export class ShipModalComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('svg', { static: false }) svgElement?: ElementRef<SVGSVGElement>;
  private moduleSubscription?: Subscription;

  // Para el template
  modules = [
    { number: 1, label: 'Projects', visited: false },
    { number: 2, label: 'Skills', visited: false },
    { number: 3, label: 'About', visited: false },
    { number: 4, label: 'Contact', visited: false },
    { number: 5, label: 'Exit', visited: false }
  ];
  visitedModules = new Set<number>();

  constructor(
    private router: Router,
    private moduleStateService: ModuleStateService,
    public modalService: ModalService
  ) {}

  ngOnInit(): void {
    this.moduleSubscription = this.moduleStateService.visitedModules$.subscribe(
      (visitedModules: Set<number>) => {
        this.updateModuleVisibility(visitedModules);
      }
    );
  }

  ngAfterViewInit(): void {
    // Forzar la recarga de los módulos visitados desde el estado
    const currentVisitedModules = this.moduleStateService.getVisitedModules();
    this.updateModuleVisibility(currentVisitedModules);
    this.setupModuleClickListeners();
  }

  private setupModuleClickListeners(): void {
    if (!this.svgElement) {
      return;
    }

    const svg = this.svgElement.nativeElement as SVGSVGElement;
    const moduleRoutes: { [key: number]: string } = {
      1: 'projects',
      2: 'skills',
      3: 'about',
      4: 'contact',
      5: 'exit'  // EXIT action
    };

    for (let i = 1; i <= 5; i++) {
      const modulePath = svg.getElementById(`MODULO ${i}`) as SVGPathElement;
      if (modulePath) {
        modulePath.style.cursor = 'pointer';
        modulePath.addEventListener('click', () => {
          this.handleModuleClick(i, moduleRoutes[i]);
        });
      } else {
      }
    }
  }

  private handleModuleClick(moduleNumber: number, action: string): void {
    // Marcar como visitado
    this.moduleStateService.setVisitedModule(moduleNumber);

    // Forzar la actualización visual inmediata
    this.updateModuleVisibility(this.moduleStateService.getVisitedModules());

    if (action === 'exit') {
      // Si es EXIT, esperar un poco y luego cerrar el modal
      // Esto asegura que el estado se guarde correctamente
      setTimeout(() => {
        this.onBack();
      }, 100);
    } else {
      // Si es otro módulo, abrir el modal correspondiente
      this.modalService.openModal(action);
    }
  }

  ngOnDestroy(): void {
    if (this.moduleSubscription) {
      this.moduleSubscription.unsubscribe();
    }
  }

  private updateModuleVisibility(visitedModules: Set<number>): void {
    // Actualizar el conjunto de módulos visitados para el template
    this.visitedModules = visitedModules;

    // Actualizar el arreglo de módulos
    this.modules.forEach(module => {
      module.visited = visitedModules.has(module.number);
    });

    if (!this.svgElement) {
      setTimeout(() => {
        this.updateModuleVisibility(visitedModules);
      }, 100);
      return;
    }

    const svg = this.svgElement.nativeElement as SVGSVGElement;

    const RED_COLOR = '#71040B';
    const GREEN_COLOR = '#047109';
    const OPACITY = '0.6';

    for (let i = 1; i <= 5; i++) {
      const modulePath = svg.getElementById(`MODULO ${i}`) as SVGPathElement;
      if (modulePath) {
        if (visitedModules.has(i)) {
          modulePath.setAttribute('fill', GREEN_COLOR);
          modulePath.setAttribute('fill-opacity', OPACITY);
        } else {
          modulePath.setAttribute('fill', RED_COLOR);
          modulePath.setAttribute('fill-opacity', OPACITY);
        }
      } else {
      }
    }
  }

  onBack(): void {
    // Incrementar contador de veces que se presiona EXIT
    const pressCount = this.moduleStateService.incrementExitPressCount();

    // Solo marcar como visitado la SEGUNDA VEZ en adelante
    // (ignorar la primera vez que es la carga inicial en HOME)
    if (pressCount >= 2) {
      this.moduleStateService.setVisitedModule(5);
      this.updateModuleVisibility(this.moduleStateService.getVisitedModules());
    }

    this.modalService.closeModal();
  }
}
