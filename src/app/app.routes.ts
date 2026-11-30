import { Routes } from '@angular/router';
import { LangShell } from './core/lang-shell';

const pages: Routes = [
  { path: '', loadComponent: () => import('./pages/home').then((m) => m.HomePage) },
  { path: 'work', loadComponent: () => import('./pages/work').then((m) => m.WorkPage) },
  { path: 'work/:slug', loadComponent: () => import('./pages/case-study').then((m) => m.CaseStudyPage) },
  { path: 'experience', loadComponent: () => import('./pages/experience').then((m) => m.ExperiencePage) },
  { path: 'skills', loadComponent: () => import('./pages/skills').then((m) => m.SkillsPage) },
  { path: 'about', loadComponent: () => import('./pages/about').then((m) => m.AboutPage) },
  { path: 'contact', loadComponent: () => import('./pages/contact').then((m) => m.ContactPage) },
  { path: '404', loadComponent: () => import('./pages/not-found').then((m) => m.NotFoundPage) },
  { path: '**', loadComponent: () => import('./pages/not-found').then((m) => m.NotFoundPage) },
];

/** English at the root (default), Arabic under /ar. Both are fully prerendered. */
export const routes: Routes = [
  { path: 'ar', component: LangShell, data: { lang: 'ar' }, children: pages },
  { path: '', component: LangShell, data: { lang: 'en' }, children: pages },
];
