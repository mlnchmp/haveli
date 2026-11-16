import { Routes } from '@angular/router';
import { Home } from './pages/home/home';

/** The page title follows the language (see `I18n`), so the route doesn't set one. */
export const routes: Routes = [{ path: '', component: Home }];
