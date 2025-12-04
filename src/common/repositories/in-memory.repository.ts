import { Injectable } from '@nestjs/common';
import { IGenericRepository } from './generic.repository';

/**
 * In-Memory Repository Implementation
 * 
 * This class provides a Map-based in-memory storage that implements
 * the IGenericRepository interface. It allows easy swapping to a
 * database-backed implementation (e.g., PostgreSQL, MongoDB) without
 * changing the service layer code.
 * 
 * Design Pattern: Repository Pattern
 * - Abstracts data access logic from business logic
 * - Enables unit testing with mock data
 * - Allows database switching without service changes
 */
@Injectable()
export class InMemoryRepository<T extends { id: string }> implements IGenericRepository<T> {
  // In-memory storage using Map for O(1) lookups
  private data: Map<string, T> = new Map();

  /**
   * Create a new entity in the store
   * @param data - The entity to store (must have an 'id' property)
   */
  async create(data: T): Promise<T> {
    this.data.set(data.id, data);
    return data;
  }

  /**
   * Find an entity by its unique identifier
   * @param id - The entity ID to search for
   * @returns The entity if found, null otherwise
   */
  async findById(id: string): Promise<T | null> {
    const item = this.data.get(id);
    return item || null;
  }

  /**
   * Retrieve all entities from the store
   * @returns Array of all stored entities
   */
  async findAll(): Promise<T[]> {
    return Array.from(this.data.values());
  }

  /**
   * Update an existing entity with partial data
   * @param id - The entity ID to update
   * @param data - Partial data to merge with existing entity
   * @returns Updated entity if found, null otherwise
   */
  async update(id: string, data: Partial<T>): Promise<T | null> {
    const existing = this.data.get(id);
    if (!existing) {
      return null;
    }
    // Merge existing data with new partial data
    const updated = { ...existing, ...data };
    this.data.set(id, updated);
    return updated;
  }
}
