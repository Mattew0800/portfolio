import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CockpitViewerComponent } from '../cockpit-viewer/cockpit-viewer';
import { OrientationGuardComponent } from '../presentation/components/orientation-guard/orientation-guard';

@Component({
    selector: 'app-cockpit-entry',
    standalone: true,
    imports: [CommonModule, CockpitViewerComponent, OrientationGuardComponent],
    templateUrl: './cockpit-entry.html',
})
export class CockpitEntryComponent implements OnInit, OnDestroy {
    isMobilePortrait = false;
    private isMobileDevice = false;

    private readonly orientationQuery = '(orientation: portrait) and (pointer: coarse) and (max-width: 1024px)';
    private readonly mobileDeviceQuery = '(pointer: coarse)';
    private orientationMediaQuery?: MediaQueryList;
    private orientationListener?: (event: MediaQueryListEvent) => void;

    get shouldBlockViewer(): boolean {
        return this.isMobileDevice && this.isMobilePortrait;
    }

    ngOnInit(): void {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            this.isMobilePortrait = false;
            this.isMobileDevice = false;
            return;
        }

        this.orientationMediaQuery = window.matchMedia(this.orientationQuery);
        this.isMobilePortrait = this.orientationMediaQuery.matches;

        const coarsePointerQuery = window.matchMedia(this.mobileDeviceQuery);
        this.isMobileDevice = coarsePointerQuery.matches
            || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

        this.orientationListener = (event: MediaQueryListEvent) => {
            this.isMobilePortrait = event.matches;
        };

        this.orientationMediaQuery.addEventListener('change', this.orientationListener);
    }

    ngOnDestroy(): void {
        if (this.orientationMediaQuery && this.orientationListener) {
            this.orientationMediaQuery.removeEventListener('change', this.orientationListener);
        }
    }
}
