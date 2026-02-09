import { Type } from 'class-transformer';
import { IngestType } from './ingest-type.enum';
import { MeterIngestDto } from './meter-ingest.dto';
import { VehicleIngestDto } from './vehicle-ingest.dto';
import { IsEnum, ValidateNested } from 'class-validator';

export class IngestDto {
  @IsEnum(IngestType)
  type: IngestType;

  @ValidateNested()
  @Type(() => Object)
  payload: MeterIngestDto | VehicleIngestDto;
}
