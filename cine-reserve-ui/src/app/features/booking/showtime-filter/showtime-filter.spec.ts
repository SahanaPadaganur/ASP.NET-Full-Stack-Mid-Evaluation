import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShowtimeFilter } from './showtime-filter';

describe('ShowtimeFilter', () => {
  let component: ShowtimeFilter;
  let fixture: ComponentFixture<ShowtimeFilter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShowtimeFilter],
    }).compileComponents();

    fixture = TestBed.createComponent(ShowtimeFilter);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
