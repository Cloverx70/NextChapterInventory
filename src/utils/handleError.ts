import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

export default function handleError(e: Error) {
  if (e instanceof NotFoundException) throw new NotFoundException(e.message);
  else if (e instanceof UnauthorizedException)
    throw new UnauthorizedException(e.message);
  else throw new BadRequestException(e.message);
}
