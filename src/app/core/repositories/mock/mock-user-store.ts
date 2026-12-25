import { inject, Injectable } from '@angular/core';
import { STORAGE_KEYS } from '../../constants/storage-keys';
import { StorageService } from '../../services/storage.service';
import { buildUserSeed, MockUserRecord } from '../../mock/mock-data';
import { User } from '../../models';

/** In-memory (localStorage-backed) user table shared by the mock auth and user repositories. */
@Injectable({ providedIn: 'root' })
export class MockUserStore {
  private readonly storage = inject(StorageService);
  private records: MockUserRecord[] =
    this.storage.get<MockUserRecord[]>(STORAGE_KEYS.mockUsers) ?? buildUserSeed();

  constructor() {
    this.persist();
  }

  all(): MockUserRecord[] {
    return this.records;
  }

  nextId(): number {
    return this.records.reduce((max, r) => Math.max(max, r.id), 0) + 1;
  }

  replaceAll(records: MockUserRecord[]): void {
    this.records = records;
    this.persist();
  }

  persist(): void {
    this.storage.set(STORAGE_KEYS.mockUsers, this.records);
  }

  toUser(record: MockUserRecord): User {
    const { password: _password, ...user } = record;
    return user;
  }
}
