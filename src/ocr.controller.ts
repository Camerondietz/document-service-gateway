import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import axios from 'axios';
import FormData from 'form-data';
import * as fs from 'fs';
import { extname } from 'path';

@Controller('ocr')
export class OcrController {
  private ocrServiceUrl =
    process.env.OCR_SERVICE_URL || 'http://localhost:8001';

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueName = `${Date.now()}-${file.originalname}`;
          cb(null, uniqueName);
        },
      }),
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    const filePath = file.path;
    const formData = new FormData();
    formData.append('file', fs.createReadStream(filePath));

    const response = await axios.post(`${this.ocrServiceUrl}/ocr`, formData, {
      headers: formData.getHeaders(),
    });

    const text = response.data.text;
    const classification = this.classify(text);

    // Optional: delete temp file
    fs.unlink(filePath, () => {});

    return { classification, text };
  }

  private classify(text: string) {
    if (text.includes('Invoice')) return 'Invoice';
    if (text.includes('Purchase Order')) return 'Purchase Order';
    if (text.includes('Tax Exempt')) return 'Tax Exemption';
    return 'Unclassified Document';
  }
}
