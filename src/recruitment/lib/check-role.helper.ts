import { User } from '@/admin/user/entities/user.entity';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';

export async function getUserWithRoles(
  userRepository: Repository<User>,
  userId: number,
): Promise<User> {
  const user = await userRepository.findOne({
    where: { id: userId },
    relations: ['roles', 'profile', 'department'],
  });
  if (!user) throw new NotFoundException('User not found');
  return user;
}
export function hasRole(user: User, role: string): boolean {
  return user.roles.some((r) => r.name === role);
}
