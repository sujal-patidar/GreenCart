import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const convertSvgToPng = async () => {
    try {
        const svgPath = path.join(__dirname, '../../client/src/assets/logo.svg');
        const pngPath = path.join(__dirname, '../assets/logo.png');

        if (!fs.existsSync(svgPath)) {
            return null;
        }

        if (fs.existsSync(pngPath)) {
            fs.unlinkSync(pngPath);
        }

        const assetsDir = path.join(__dirname, '../assets');
        if (!fs.existsSync(assetsDir)) {
            fs.mkdirSync(assetsDir, { recursive: true });
        }

        const svgBuffer = fs.readFileSync(svgPath);

        await sharp(svgBuffer)
            .resize(528, 120, { 
                fit: 'contain', 
                background: { r: 255, g: 255, b: 255, alpha: 0 }
            })
            .png({ 
                quality: 100, 
                compressionLevel: 0,
                palette: false
            })
            .toFile(pngPath);

        return pngPath;
    } catch (error) {
        return null;
    }
};
