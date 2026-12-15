import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Headers, SetMetadata} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { ApiTags } from '@nestjs/swagger';
import { Auth, GetUser, rawHeaders, RoleProtected } from './decorators';

import { AuthService } from './auth.service';
import { CreateUserDto, LoginUserDto } from './dto';
import { User } from './entities/user.entity';
import { IncomingHttpHeaders } from 'http';
import { UserRoleGuard } from './guards/user-role.guard';
import { ValidRoles } from './interfaces';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  createUser(@Body() createUserDto: CreateUserDto) {
    return this.authService.create(createUserDto);
  }

  @Post('login')
  loginUser(@Body() loginUserDto: LoginUserDto) {
    return this.authService.login(loginUserDto);
  }

  @Get('check-status')
  @Auth()
  checkAuthStatus(
    @GetUser() user: User
  ) {
    return this.authService.checkAuthStatus( user );
  }

  @Get('private')
  @UseGuards( AuthGuard() )
  testingPrivateRoute(
    // @Req() request: Express.Request
    // @GetUser(['email', 'fullName', 'role']) user:User
    @Req() request: Express.Request,
    @GetUser() user:User,
    @GetUser('email') userEmail:string,
    @rawHeaders() rawHeaders:String[],
    @Headers() headers:IncomingHttpHeaders,
  ){
    // console.log(request);
    // console.log({user: request.user });
    // console.log({user});
    console.log(request);
    return{
      ok: true,
      message: "Hola mundo private",
      user,
      userEmail,
      rawHeaders,
      headers,
    }}
  
  @Get('private2')
  // Permisos Forma 1 -> @SetMetadata('roles', ['admin','super-user'])
  // Permisos Forma 2 
  @RoleProtected(ValidRoles.superuser)
  @UseGuards( AuthGuard(), UserRoleGuard )
  privateRoute2(
    @GetUser() user:User
  ){
    return {
      ok: true,
      user,
    }
  }

  @Get('private3')
  @Auth(ValidRoles.superuser, ValidRoles.admin)
  privateRoute3(
    @GetUser() user:User
  ){
    return {
      ok: true,
      user,
    }
  }
}
