'use server';

import { minioClient, BUCKET_NAME } from '@/lib/storage';
import { v4 as uuidv4 } from 'uuid';

export async function uploadImageAction(formData: FormData): Promise<string | null> {
    const file = formData.get('file') as File;
    if (!file) return null;

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = `${uuidv4()}-${file.name}`;
    const metaData = {
        'Content-Type': file.type,
    };

    try {
        await minioClient.putObject(BUCKET_NAME, fileName, buffer, buffer.length, metaData);
        // Return Public URL (assuming localhost access)
        // In production, this would be the configured public URL of MinIO
        return `http://localhost:9000/${BUCKET_NAME}/${fileName}`;
    } catch (err) {
        console.error("Upload failed:", err);
        return null;
    }
}
