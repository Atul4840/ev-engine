import { IsNumber, IsDateString, IsString, Min } from 'class-validator';

export class MeterIngestDto {
  @IsString()
  meterId: string;

  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  kwhConsumedAc: number;

  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  voltage: number;


  @IsDateString()
  timestamp: string;
}
