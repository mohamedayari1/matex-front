import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MateXComponent } from './component/mate-x.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxChessBoardModule } from 'ngx-chess-board';
import { MatexRoutingModule } from './mate-x-routing.module';

@NgModule({
  declarations: [MateXComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgxChessBoardModule,
    MatexRoutingModule,
    FormsModule
  ]
})
export class MateXModule { }
