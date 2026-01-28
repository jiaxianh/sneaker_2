import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { SneakersService } from './sneakers.service';
import { SearchSneakersDto } from './dto/search-sneakers.dto';

@Controller('api/sneakers')
export class SneakersController {
  constructor(private readonly sneakersService: SneakersService) {}

  @Get()
  async getAll() {
    return this.sneakersService.getAllTracked();
  }

  @Get('search')
  @UsePipes(new ValidationPipe({ transform: true }))
  async search(@Query() query: SearchSneakersDto) {
    return this.sneakersService.search(query.q);
  }

  @Get(':styleId')
  async findOne(@Param('styleId') styleId: string) {
    return this.sneakersService.findByStyleId(styleId);
  }

  @Get(':styleId/prices')
  async getPrices(@Param('styleId') styleId: string) {
    const sneaker = await this.sneakersService.findByStyleId(styleId);
    return sneaker.prices;
  }

  @Post(':styleId/track')
  async track(@Param('styleId') styleId: string) {
    return this.sneakersService.track(styleId);
  }
}
