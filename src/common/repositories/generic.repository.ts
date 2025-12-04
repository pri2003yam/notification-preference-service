/**
 * Generic Repository Interface
 * 
 * Defines the contract for all repository implementations.
 * This abstraction allows the service layer to remain agnostic
 * of the underlying data storage mechanism.
 * 
 * Benefits:
 * - Dependency Inversion: Services depend on abstraction, not concrete implementation
 * - Easy to mock for unit testing
 * - Database-agnostic: Swap from in-memory to PostgreSQL/MongoDB without code changes
 * 
 * @template T - The entity type this repository manages
 */
export interface IGenericRepository<T> {
  /** Create a new entity */
  create(data: T): Promise<T>;
  
  /** Find entity by unique identifier */
  findById(id: string): Promise<T | null>;
  
  /** Retrieve all entities */
  findAll(): Promise<T[]>;
  
  /** Update an existing entity with partial data */
  update(id: string, data: Partial<T>): Promise<T | null>;
}
