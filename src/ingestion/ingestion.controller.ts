import { Body, Controller, Post } from '@nestjs/common';
import { IngestionService } from './ingestion.service';
import { IngestDto } from './dto/ingest.dto';

@Controller('v1/ingest')
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post()
  async ingest(@Body() dto) {
    return this.ingestionService.ingest(dto);
  }
}
