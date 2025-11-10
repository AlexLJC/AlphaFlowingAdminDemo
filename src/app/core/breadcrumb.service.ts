
import { Injectable, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

export interface Crumb { label: string; url: string }

@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  crumbs = signal<Crumb[]>([]);

  constructor(private router: Router) {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.build());
  }

  private build() {
    const result: Crumb[] = [];
    let url = '';
    let current: ActivatedRoute | null = (this.router.routerState as any).root;

    while (current) {
      const snap = (current as any)?.snapshot;
      const segs = snap?.url ? snap.url.map((s: any) => s.path).filter(Boolean) : [];
      if (segs.length) url += '/' + segs.join('/');
      const label = snap?.data?.['breadcrumb'];
      if (label) result.push({ label, url });
      current = current.firstChild ?? null;
    }
    this.crumbs.set(result);
  }
}
