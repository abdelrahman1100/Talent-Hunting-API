// utils/find-by-id-or-fail.ts
import { NotFoundException } from '@nestjs/common';
import { Repository, ObjectLiteral } from 'typeorm';

export async function findByIdOrFail<T extends ObjectLiteral>(
  repo: Repository<T>,
  id: number,
  entityName = 'Entity',
): Promise<T> {
  const entity = await repo.findOneBy({ id } as any);
  if (!entity) {
    throw new NotFoundException(`${entityName} not found`);
  }
  return entity;
}
