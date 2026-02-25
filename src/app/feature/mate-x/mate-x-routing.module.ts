import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MateXComponent } from './component/mate-x.component';

const routes: Routes = [
  {
    path: '',
    component: MateXComponent,
    data: { title: 'Matex' }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MatexRoutingModule {}
