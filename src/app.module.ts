import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { OcrController } from './ocr.controller';

@Module({
  imports: [],
  controllers: [AppController, OcrController],
  providers: [AppService],
})
export class AppModule {}
