import { TestBed } from '@angular/core/testing';
import { CinemaService } from './cinema.service';

//import { Cinema } from './cinema';

describe('Cinema', () => {
  let service: CinemaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CinemaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
