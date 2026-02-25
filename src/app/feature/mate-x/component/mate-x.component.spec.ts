import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MateXComponent } from './mate-x.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NgxChessBoardModule } from 'ngx-chess-board';
import { FormsModule } from '@angular/forms';

describe('MateXComponent', () => {
  let component: MateXComponent;
  let fixture: ComponentFixture<MateXComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MateXComponent],
      imports: [
        HttpClientTestingModule,
        NgxChessBoardModule,
        FormsModule
      ]
    });
    fixture = TestBed.createComponent(MateXComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});