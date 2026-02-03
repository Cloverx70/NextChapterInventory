// src/aws/s3.service.ts

import {
  CopyObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Injectable, InternalServerErrorException } from '@nestjs/common';

import handleError from '../handleError';
import { randomUUID } from 'crypto';

@Injectable()
export class S3Service {
  private readonly bucket = process.env.AWS_S3_BUCKET!;
  private readonly region = process.env.AWS_REGION!;

  private readonly s3 = new S3Client({
    region: this.region,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  });

  async duplicateFileByURL(url: string, folder: string) {
    const oldKey = this.keyFromUrl(url);

    const newKey = `${folder}/${randomUUID()}-${oldKey.split('/').pop()}`;

    await this.s3.send(
      new CopyObjectCommand({
        Bucket: this.bucket,
        CopySource: `${this.bucket}/${oldKey}`,
        Key: newKey,
      }),
    );

    return {
      key: newKey,
      url: this.publicUrlFromKey(newKey),
    };
  }

  async uploadFile(file: Express.Multer.File, folder: string) {
    try {
      const safeName = file.originalname.replace(/\s+/g, '-');
      const key = `${folder}/${randomUUID()}-${safeName}`;

      await this.s3.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );

      return { key, url: this.publicUrlFromKey(key) };
    } catch (err) {
      handleError(err);
    }
  }

  async deleteFileByKey(key: string): Promise<{ ok: true }> {
    try {
      await this.s3.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );
      return { ok: true };
    } catch (err) {
      throw new InternalServerErrorException('S3 delete failed');
    }
  }

  async deleteFileByUrl(url: string): Promise<{ ok: true }> {
    const key = this.keyFromUrl(url);
    return this.deleteFileByKey(key);
  }

  async replaceFile(params: {
    file: Express.Multer.File;
    folder: string;
    oldKey?: string | null;
    oldUrl?: string | null;
  }) {
    const { file, folder, oldKey, oldUrl } = params;

    const keyToDelete = oldKey ?? (oldUrl ? this.keyFromUrl(oldUrl) : null);

    if (keyToDelete) {
      try {
        await this.deleteFileByKey(keyToDelete);
      } catch {}
    }

    return this.uploadFile(file, folder);
  }

  async exists(key: string): Promise<boolean> {
    try {
      await this.s3.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );
      return true;
    } catch {
      return false;
    }
  }

  private publicUrlFromKey(key: string) {
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;
  }

  private keyFromUrl(url: string): string {
    try {
      const u = new URL(url);
      const key = decodeURIComponent(u.pathname.replace(/^\/+/, ''));
      if (!key) throw new Error('Invalid S3 URL');
      return key;
    } catch {
      throw new InternalServerErrorException('Invalid S3 URL');
    }
  }
}
