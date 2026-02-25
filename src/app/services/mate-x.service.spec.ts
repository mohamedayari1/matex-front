import { TestBed } from '@angular/core/testing';

import { MateXService } from './mate-x.service';

describe('MateXService', () => {
  let service: MateXService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MateXService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
