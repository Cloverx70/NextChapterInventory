import { IsNumber, Max, Min } from 'class-validator';

export class PercentOffConfigDto {
  @IsNumber()
  @Min(0.01)
  @Max(100)
  percent: number;
}
