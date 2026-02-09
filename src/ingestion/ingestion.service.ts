import { BadRequestException, Injectable } from '@nestjs/common';
import { IngestDto } from './dto/ingest.dto';
import { IngestType } from './dto/ingest-type.enum';
import { MeterIngestDto } from './dto/meter-ingest.dto';
import { VehicleIngestDto } from './dto/vehicle-ingest.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class IngestionService {
  constructor(private readonly prisma: PrismaService) {}

  async ingest(dto: IngestDto) {
    switch (dto.type) {
      case IngestType.METER:
        return this.handleMeter(dto.payload as MeterIngestDto);

      case IngestType.VEHICLE:
        return this.handleVehicle(dto.payload as VehicleIngestDto);

      default:
        throw new BadRequestException('Invalid ingestion type');
    }
  }

  // i can create a helper but this is a small project so i have written here :)

  private async handleMeter(payload: MeterIngestDto) {
    // LIVE STATUS UPSERT
    await this.prisma.meterLiveStatus.upsert({
      where: { meterId: payload.meterId },
      update: {
        kwhConsumedAc: payload.kwhConsumedAc,
        voltage: payload.voltage,
        updatedAt: new Date(payload.timestamp),
      },
      create: {
        meterId: payload.meterId,
        kwhConsumedAc: payload.kwhConsumedAc,
        voltage: payload.voltage,
        updatedAt: new Date(payload.timestamp),
      },
    });

    // HISTORY INSERT
    await this.prisma.meterTelemetryHistory.create({
      data: {
        meterId: payload.meterId,
        kwhConsumedAc: payload.kwhConsumedAc,
        voltage: payload.voltage,
        timestamp: new Date(payload.timestamp),
      },
    });

    return { status: 'METER_SAVED', payload };
  }

  private async handleVehicle(payload: VehicleIngestDto) {
    // LIVE STATUS UPSERT
    await this.prisma.vehicleLiveStatus.upsert({
      where: { vehicleId: payload.vehicleId },
      update: {
        soc: payload.soc,
        kwhDeliveredDc: payload.kwhDeliveredDc,
        batteryTemp: payload.batteryTemp,
        updatedAt: new Date(payload.timestamp),
      },
      create: {
        vehicleId: payload.vehicleId,
        soc: payload.soc,
        kwhDeliveredDc: payload.kwhDeliveredDc,
        batteryTemp: payload.batteryTemp,
        updatedAt: new Date(payload.timestamp),
      },
    });

    // HISTORY INSERT
    await this.prisma.vehicleTelemetryHistory.create({
      data: {
        vehicleId: payload.vehicleId,
        soc: payload.soc,
        kwhDeliveredDc: payload.kwhDeliveredDc,
        batteryTemp: payload.batteryTemp,
        timestamp: new Date(payload.timestamp),
      },
    });

    return { status: 'VEHICLE_SAVED', payload };
  }
}

