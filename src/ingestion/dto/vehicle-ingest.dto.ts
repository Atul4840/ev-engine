import { IsNumber, IsString, IsDateString, Min, Max } from 'class-validator';

export class VehicleIngestDto {
  @IsString()
  vehicleId: string;

  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  @Max(100)
  soc: number;

  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  kwhDeliveredDc: number;

  @IsNumber({ allowNaN: false, allowInfinity: false })
  batteryTemp: number;


  @IsDateString()
  timestamp: string;
}
