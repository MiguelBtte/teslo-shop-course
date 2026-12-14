import { BadRequestException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';

import * as bcrypt from 'bcrypt';
import { LoginUserDto } from './dto';
import { JwtPayload } from './interfaces/jwt.interface';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService:JwtService
  ){}
  // Create User
  async create(createUserDto: CreateUserDto) {
    try {
      const {password, ...userData} = createUserDto
      const user = this.userRepository.create( {
        ...userData,
        password: bcrypt.hashSync(password, 10)
      } );
      await this.userRepository.save(user);
      delete user.password
      // return JWT
      return {
        ...user,
        //token: this.getJwtToken( {email: user.email} )
        token: this.getJwtToken({id: user.id})
      };
    } catch (error) {
      this.handeDBErrors(error);
      
    }
  }
  // Login User
  async login(loginUserDto: LoginUserDto) {
    //const{ password, email} = loginUserDto;
    const{ password, email} = loginUserDto;
    const user = await this.userRepository.findOne({
      where: { email },
      select: { id:true, email:true, password:true }
    });
    if (!user)
      throw new UnauthorizedException('Credentials are not valid! (Wrong email)')
    if( !bcrypt.compareSync(password, user.password ))
      throw new UnauthorizedException('Credentials are not valid! (Wrong password)')
    // return JWT
    return {
      ...user,
      //token: this.getJwtToken( {email: user.email} )
      token: this.getJwtToken({id: user.id})
    };
  }

  async checkAuthStatus( user: User ){
    return {
      ...user,
      token: this.getJwtToken({ id: user.id })
    };
  }

  private getJwtToken (payload:JwtPayload){
    
    const token = this.jwtService.sign( payload );
    return token;

  }

  private handeDBErrors(error:any):never{
    if (error.code === '23505')
      throw new BadRequestException( error.detail );
    console.log(error);
    throw new InternalServerErrorException('Please check server logs')
      
  }
}
