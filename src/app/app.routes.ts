import { Routes } from '@angular/router';
import { SiteShell } from './layout/site-shell/site-shell';

/**
 * - `/`: the full website. Loaded with the app, so the gate intro can start
 *   without waiting for a second download.
 * - `/menu`: the plain table menu that the QR codes on the tables open; lazy, so
 *   the website's code isn't held up by it.
 * The page title follows the language (see `I18n`), so the routes don't set one.
 */
export const routes: Routes = [
  {
    path: 'menu',
    loadComponent: () => import('./pages/qr-menu/qr-menu').then((m) => m.QrMenu),
  },
  { path: '', pathMatch: 'full', component: SiteShell },
  { path: '**', redirectTo: '' },
];
