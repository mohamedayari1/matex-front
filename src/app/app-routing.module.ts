import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'matex',
    loadChildren: () =>
      import('./feature/mate-x/mate-x.module').then((m) => m.MateXModule)
  },
  {
    path: '**',
    redirectTo: 'matex' // Redirect to 'matex' route by default
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
