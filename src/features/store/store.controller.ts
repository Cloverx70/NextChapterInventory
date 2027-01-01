import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { Public } from '../auth/decorators/public.decorator';
import { QuoteCartDto } from './dto/quote-cart.dto';
import { StoreService } from './store.service';

@Public()
@Controller('store')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get('home')
  home() {
    return this.storeService.home();
  }

  @Get('products')
  products(
    @Query('q') q = '',
    @Query('category') category?: string,
    @Query('deal') deal?: string,
    @Query('l') limit = '20',
    @Query('p') page = '1',
  ) {
    return this.storeService.products({
      q,
      category,
      deal,
      limit: Number(limit),
      page: Number(page),
    });
  }

  @Get('products/:id')
  product(@Param('id') id: string) {
    return this.storeService.product(id);
  }

  @Get('categories')
  categories() {
    return this.storeService.categories();
  }

  @Get('categories/:slug')
  category(@Param('slug') slug: string) {
    return this.storeService.category(slug);
  }

  @Get('deals')
  deals() {
    return this.storeService.deals();
  }

  @Get('deals/:id')
  deal(@Param('id') id: string) {
    return this.storeService.deal(id);
  }

  @Post('cart/quote')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  quote(@Body() dto: QuoteCartDto) {
    return this.storeService.quote(dto);
  }
}
