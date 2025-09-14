import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    console.log('requiredRoles', requiredRoles);
    if (!requiredRoles || requiredRoles.length === 0) return true;
    console.log('requiredRoles', requiredRoles);
    const { user } = context.switchToHttp().getRequest();
    if (!user || !user.roles) return false;
    console.log('user', user);
    const hasRole = user.roles.some((role: string) =>
      requiredRoles.includes(role),
    );
    if (!hasRole)
      throw new ForbiddenException('You do not have the required role');
    console.log('hasRole', hasRole);
    return hasRole;
  }
}
