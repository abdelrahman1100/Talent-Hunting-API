import { ConflictException } from '@nestjs/common';
import { ILike, ObjectLiteral, Repository } from 'typeorm';

export async function checkDuplicateByFieldInsensitive<T extends ObjectLiteral>(
  repo: Repository<T>,
  field: keyof T,
  value: string,
  entityName = 'Entity',
): Promise<void> {
  const count = await repo.count({
    where: { [field]: ILike(value) } as any,
  });

  if (count > 0) {
    throw new ConflictException(
      `${entityName} with this ${String(field)} already exists`,
    );
  }
}
