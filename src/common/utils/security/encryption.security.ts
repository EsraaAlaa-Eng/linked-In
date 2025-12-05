
import { createCipheriv, randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';

export const generateEncryptedPhone = async (

    plaintext: string,

): Promise<{ iv: string; encryptedData: string }> => {
    const iv = randomBytes(16);

    const algorithm = 'aes-256-ctr';
    const secretKey = process.env.ENCRYPTION_KEY as string;
    const key = (await promisify(scrypt)(secretKey, 'salt', 32)) as Buffer;

    const cipher = createCipheriv(algorithm, key, iv);

    const encryptedData = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    return {
        iv: iv.toString('hex'),
        encryptedData: encryptedData.toString('hex'),
    };
};




export const decryptEncryptedPhone = async (

    ivHex: string,
    encryptedDataHex: string,
): Promise<string> => {
    const algorithm = 'aes-256-ctr';
    const secretKey = process.env.ENCRYPTION_KEY as string;
    const iv = Buffer.from(ivHex, 'hex');
    const encryptedData = Buffer.from(encryptedDataHex, 'hex');
    const key = (await promisify(scrypt)(secretKey, 'salt', 32)) as Buffer;
    const decipher = createCipheriv(algorithm, key, iv);
    const decryptedData = Buffer.concat([decipher.update(encryptedData), decipher.final()]);
    return decryptedData.toString();
}



import { createDecipheriv, scryptSync } from "crypto";

export function decryptEncryptedPhoneSync(ivHex: string, dataHex: string) {
    const algorithm = "aes-256-ctr";
    const key = scryptSync(process.env.ENCRYPTION_KEY!, "salt", 32);

    const iv = Buffer.from(ivHex, "hex");
    const encryptedData = Buffer.from(dataHex, "hex");

    const decipher = createDecipheriv(algorithm, key, iv);
    const decrypted = Buffer.concat([
        decipher.update(encryptedData),
        decipher.final(),
    ]);

    return decrypted.toString();
}
