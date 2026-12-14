import { BadRequestException, CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { META_ROLES } from '../decorators/role-protected.decorator';

@Injectable()
export class UserRoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector 
){}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    
    const validRoles: string[] = this.reflector.get(META_ROLES,context.getHandler())
    
    if (!validRoles) return true;
    if (validRoles.length===0) return true;
    const rq = context.switchToHttp().getRequest();
    const user = rq.user;

    // console.log({validRoles});
    // new BadRequestException("ola mundo")

    if (!user)
      throw new BadRequestException('User not found');
    
    console.log({userRoles: user.roles});
    // esto se genera con forof
    for (const role of user.roles) {
      if (validRoles.includes( role )){
        return true;
      }
    }
    throw new ForbiddenException(`user ${user.fullName} need a valid role: [${ validRoles}]`)
  }
}
