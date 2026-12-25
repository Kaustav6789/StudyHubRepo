import { TestBed } from '@angular/core/testing';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { provideRouter } from '@angular/router';
import { provideRepositories } from '../../../core/repositories/repositories.providers';
import { ActivityService } from '../../../core/services/activity.service';
import { StudyStateService } from '../../../core/services/study-state.service';
import { StudyComponent } from './study.component';

describe('StudyComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [StudyComponent, MatSnackBarModule],
      providers: [provideRouter([]), provideRepositories()],
    });
  });

  it('renders the selected topic and records viewing once', async () => {
    const study = TestBed.inject(StudyStateService);
    study.load();
    await new Promise((resolve) => setTimeout(resolve, 250));

    const activity = TestBed.inject(ActivityService);
    const fixture = TestBed.createComponent(StudyComponent);
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 20));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Introduction');
    expect(activity.logs().filter((entry) => entry.action === 'VIEW')).toHaveLength(1);

    fixture.destroy();
  });
});
