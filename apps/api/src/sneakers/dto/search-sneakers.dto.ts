import { IsString, IsNotEmpty } from 'class-validator';

export class SearchSneakersDto {
  @IsString()
  @IsNotEmpty()
  q: string;
}
