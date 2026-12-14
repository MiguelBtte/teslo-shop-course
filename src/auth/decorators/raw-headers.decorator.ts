// Nota importante, raw headers suele ir en common, se queda en decorators solo para documentar :)
import { createParamDecorator, ExecutionContext, InternalServerErrorException } from "@nestjs/common";

export const rawHeaders = createParamDecorator(
    (data: string, ctx:ExecutionContext) => {
        const rq = ctx.switchToHttp().getRequest();
        const rawHeaders = rq.rawHeaders;
        
        if (!rawHeaders)
            throw new InternalServerErrorException('looks like we have sum cooked headers (no rawHeaders err)')
        return ( !data ) ? rawHeaders: rawHeaders[data]; 
    }
)