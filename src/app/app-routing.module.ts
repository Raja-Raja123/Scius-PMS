import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminAuthGuard } from './admin/admin-auth.guard';
import { UserAuthGuard } from './user/user-auth.guard';
import { OrganizationComponent } from './organization/organization.component';
import { UserComponent } from './user/user.component';
import { PrivacypolicyComponent } from './user/privacypolicy/privacypolicy.component';

const routes: Routes = [
  { path: '', redirectTo: 'Login', pathMatch: 'full' },
  // { path: 'Admin', component: LoginComponent },
  { path: 'Login', component: OrganizationComponent },
  { path: 'Privacypolicy', component: PrivacypolicyComponent },
  {
    path: '',
    loadChildren: () =>
      import('src/app/admin/admin.module').then((m) => m.AdminModule),
    canActivate: [AdminAuthGuard],
  },

  {
    path: '',
    loadChildren: () => import('./user/user.module').then((m) => m.UserModule),
    canActivate: [UserAuthGuard],
  },
  {
    path: 'client',
    loadChildren: () => import('./client/client.module').then((m) => m.ClientModule),
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule],
})
export class AppRoutingModule { }
