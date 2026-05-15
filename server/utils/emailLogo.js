import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { convertSvgToPng } from './convertLogo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getLogoPath = async () => {
    const logoPath = path.join(__dirname, '../assets/logo.png');
    
    if (!fs.existsSync(logoPath)) {
        await convertSvgToPng();
    }

    return fs.existsSync(logoPath) ? logoPath : null;
};

export const getLogoCIDAttachment = (logoPath) => {
    if (!logoPath) return null;
    return {
        filename: 'greencart-logo.png',
        path: logoPath,
        cid: 'greencart-logo'  
    };
};

export const getLogoHTML = (logoPath) => {
    if (logoPath) {
        return `<img src="cid:greencart-logo" alt="GreenCart" width="220" style="width:220px;height:auto;display:block;" />`;
    }
    return `<div style="font-size: 36px; font-weight: bold; color: #198754;">GreenCart</div>`;
};

export const getEmailLogo = async () => {
    const logoPath = await getLogoPath();
    const attachment = getLogoCIDAttachment(logoPath);
    const html = getLogoHTML(logoPath);
    return { attachment, html };
};
