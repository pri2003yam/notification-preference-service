import { Injectable } from '@nestjs/common';
import { IGenericRepository } from './generic.repository';

@Injectable()
export class InMemoryRepository<T extends { id: string }> implements IGenericRepository<T> {
  private data: Map<string, T> = new Map();

  async create(data: T): Promise<T> {
    this.data.set(data.id, data);
    return data;
  }

  async findById(id: string): Promise<T | null> {
    const item = this.data.get(id);
    return item || null;
  }

  async findAll(): Promise<T[]> {
    return Array.from(this.data.values());
  }

  async update(id: string, data: Partial<T>): Promise<T | null> {
    const existing = this.data.get(id);
    if (!existing) {
      return null;
    }
    const updated = { ...existing, ...data };
    this.data.set(id, updated);
    return updated;
  }
}
