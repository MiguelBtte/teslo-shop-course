import { createParamDecorator, ExecutionContext, InternalServerErrorException } from "@nestjs/common";

export const GetUser = createParamDecorator(
    ( data: string, ctx:ExecutionContext ) => {
       console.log({ctx});

       const rq = ctx.switchToHttp().getRequest();
       const user = rq.user;

       if (!user)
        throw new InternalServerErrorException('User not found (request)');
       // si se pide un dato especifico, se devuelve return user[data] si no, se hacer return user
        return ( !data ) ? user: user[data]; 
    }
);
// export const GetUser = createParamDecorator(
//     ( data, ctx:ExecutionContext ) => {
//        console.log({ctx});

//        const rq = ctx.switchToHttp().getRequest();
//        const user = rq.user;

//        if (!user)
//         throw new InternalServerErrorException('User not found (request)');

//         return user; 
//     }
// );
