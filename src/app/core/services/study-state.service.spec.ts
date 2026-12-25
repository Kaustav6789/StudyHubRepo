import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { provideRepositories } from '../repositories/repositories.providers';
import { StudyStateService } from './study-state.service';

describe('StudyStateService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRepositories()] });
  });

  it('loads 4 subjects, 12 modules and 48 topics of mock data', async () => {
    const state = TestBed.inject(StudyStateService);
    state.load();
    await new Promise((r) => setTimeout(r, 300));

    expect(state.subjects().length).toBe(4);
    expect(state.modules().length).toBe(12);
    expect(state.topics().length).toBe(48);
  });

  it('selects the first subject, module and topic by default', async () => {
    const state = TestBed.inject(StudyStateService);
    state.load();
    await new Promise((r) => setTimeout(r, 300));

    expect(state.selectedSubject()?.name).toBe('Programming');
    expect(state.selectedModule()?.name).toBe('Angular');
    expect(state.selectedTopic()?.title).toBe('Introduction');
  });

  it('reflects admin-created content immediately', async () => {
    const state = TestBed.inject(StudyStateService);
    state.load();
    await new Promise((r) => setTimeout(r, 300));

    const created = await firstValueFrom(
      state.addSubject({ name: 'Geography', description: 'Earth', icon: 'public', active: true }),
    );
    await new Promise((r) => setTimeout(r, 250));

    expect(state.subjects().some((s) => s.name === 'Geography')).toBe(true);
    expect(created.displayOrder).toBe(5);
  });

  it('hides deactivated subjects from the student tree but not the admin tree', async () => {
    const state = TestBed.inject(StudyStateService);
    state.load();
    await new Promise((r) => setTimeout(r, 300));

    const first = state.subjects()[0];
    await firstValueFrom(state.updateSubject(first.id, { active: false }));
    await new Promise((r) => setTimeout(r, 250));

    expect(state.tree().some((s) => s.id === first.id)).toBe(true);
    expect(state.activeTree().some((s) => s.id === first.id)).toBe(false);
  });

  it('reorders topics and moves a topic between modules', async () => {
    const state = TestBed.inject(StudyStateService);
    state.load();
    await new Promise((r) => setTimeout(r, 300));

    await firstValueFrom(state.reorderTopics(1, [4, 3, 2, 1]));
    await new Promise((r) => setTimeout(r, 250));
    expect(state.activeTree()[0].modules[0].topics.map((t) => t.id)).toEqual([4, 3, 2, 1]);

    await firstValueFrom(state.updateTopic(1, { moduleId: 2 }));
    await new Promise((r) => setTimeout(r, 250));
    const reactModule = state.activeTree()[0].modules[1];
    expect(reactModule.topics.some((t) => t.id === 1)).toBe(true);
  });

  it('cleans up modules and topics when their subject is deleted', async () => {
    const state = TestBed.inject(StudyStateService);
    state.load();
    await new Promise((r) => setTimeout(r, 300));

    await firstValueFrom(state.deleteSubject(state.subjects()[0]));
    await new Promise((r) => setTimeout(r, 250));

    expect(state.subjects().length).toBe(3);
    expect(state.modules().length).toBe(9);
    expect(state.topics().length).toBe(36);
  });
});
