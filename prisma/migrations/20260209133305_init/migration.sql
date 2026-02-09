-- CreateTable
CREATE TABLE "VehicleLiveStatus" (
    "vehicleId" TEXT NOT NULL,
    "soc" DECIMAL(65,30) NOT NULL,
    "kwhDeliveredDc" DECIMAL(65,30) NOT NULL,
    "batteryTemp" DECIMAL(65,30) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VehicleLiveStatus_pkey" PRIMARY KEY ("vehicleId")
);

-- CreateTable
CREATE TABLE "MeterLiveStatus" (
    "meterId" TEXT NOT NULL,
    "kwhConsumedAc" DECIMAL(65,30) NOT NULL,
    "voltage" DECIMAL(65,30) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MeterLiveStatus_pkey" PRIMARY KEY ("meterId")
);

-- CreateTable
CREATE TABLE "VehicleTelemetryHistory" (
    "id" BIGSERIAL NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "soc" DECIMAL(10,3) NOT NULL,
    "kwhDeliveredDc" DECIMAL(10,3) NOT NULL,
    "batteryTemp" DECIMAL(10,3) NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VehicleTelemetryHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MeterTelemetryHistory" (
    "id" BIGSERIAL NOT NULL,
    "meterId" TEXT NOT NULL,
    "kwhConsumedAc" DECIMAL(10,3) NOT NULL,
    "voltage" DECIMAL(10,3) NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MeterTelemetryHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VehicleTelemetryHistory_vehicleId_timestamp_idx" ON "VehicleTelemetryHistory"("vehicleId", "timestamp");

-- CreateIndex
CREATE INDEX "MeterTelemetryHistory_meterId_timestamp_idx" ON "MeterTelemetryHistory"("meterId", "timestamp");
