import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs/promises';
import { ICertificate } from '../models/Certificate.js';
import { ICertificateTemplate } from '../models/CertificateTemplate.js';
import { IOrganization } from '../models/Organization.js';
import { env } from '../config/env.js';

interface CertificateData {
    certificate: ICertificate;
    template: ICertificateTemplate;
    organization: IOrganization;
}

/**
 * Generate a PDF certificate using Puppeteer
 */
export const generateCertificatePDF = async (data: CertificateData): Promise<Buffer> => {
    const { certificate, template, organization } = data;

    const html = generateCertificateHTML(data);

    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
        const page = await browser.newPage();

        await page.setContent(html, {
            waitUntil: 'networkidle0',
        });

        // Set viewport to certificate dimensions
        await page.setViewport({
            width: template.width || 1056,
            height: template.height || 816,
        });

        const pdfBuffer = await page.pdf({
            width: `${template.width || 1056}px`,
            height: `${template.height || 816}px`,
            printBackground: true,
            margin: { top: 0, right: 0, bottom: 0, left: 0 },
        });

        return Buffer.from(pdfBuffer);
    } finally {
        await browser.close();
    }
};

/**
 * Generate HTML for certificate rendering
 */
const generateCertificateHTML = (data: CertificateData): string => {
    const { certificate, template, organization } = data;
    const { fieldPositions } = template;

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Open+Sans:wght@400;600&display=swap');
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Open Sans', sans-serif;
    }
    
    .certificate {
      position: relative;
      width: ${template.width || 1056}px;
      height: ${template.height || 816}px;
      background: ${template.backgroundImage ? `url(${template.backgroundImage})` : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
      background-size: cover;
      background-position: center;
      overflow: hidden;
    }
    
    .certificate-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      ${!template.backgroundImage ? 'background: rgba(255,255,255,0.95);' : ''}
    }
    
    .field {
      position: absolute;
      transform: translateX(-50%);
    }
    
    .logo {
      position: absolute;
      top: 30px;
      left: 50%;
      transform: translateX(-50%);
      max-height: 80px;
      max-width: 200px;
    }
    
    .signature {
      position: absolute;
      bottom: 100px;
      left: 50%;
      transform: translateX(-50%);
      max-height: 60px;
    }
    
    .qr-code {
      position: absolute;
      bottom: 30px;
      right: 30px;
      width: 80px;
      height: 80px;
    }
    
    .decorative-line {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      width: 200px;
      height: 3px;
      background: linear-gradient(90deg, transparent, #d4af37, transparent);
    }
    
    .certificate-title {
      position: absolute;
      top: 120px;
      left: 50%;
      transform: translateX(-50%);
      font-family: 'Playfair Display', serif;
      font-size: 42px;
      font-weight: 700;
      color: #1a365d;
      text-transform: uppercase;
      letter-spacing: 8px;
    }
    
    .certificate-subtitle {
      position: absolute;
      top: 175px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 14px;
      color: #4a5568;
      letter-spacing: 4px;
      text-transform: uppercase;
    }
    
    .presented-to {
      position: absolute;
      top: 220px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 16px;
      color: #718096;
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="certificate-overlay">
      ${template.logo ? `<img src="${template.logo}" class="logo" alt="Logo">` : ''}
      
      <div class="certificate-title">Certificate</div>
      <div class="certificate-subtitle">of Achievement</div>
      
      <div class="decorative-line" style="top: 205px;"></div>
      
      <div class="presented-to">This is to certify that</div>
      
      <div class="field" style="left: ${fieldPositions.name.x}%; top: ${fieldPositions.name.y}%; font-size: ${fieldPositions.name.fontSize}px; color: ${fieldPositions.name.color}; font-weight: ${fieldPositions.name.fontWeight}; font-family: 'Playfair Display', serif; text-align: ${fieldPositions.name.textAlign};">
        ${certificate.holder.name}
      </div>
      
      <div class="decorative-line" style="top: ${fieldPositions.name.y + 8}%; width: 300px;"></div>
      
      <div style="position: absolute; left: 50%; top: ${fieldPositions.course.y - 5}%; transform: translateX(-50%); font-size: 14px; color: #718096;">
        has successfully completed
      </div>
      
      <div class="field" style="left: ${fieldPositions.course.x}%; top: ${fieldPositions.course.y}%; font-size: ${fieldPositions.course.fontSize}px; color: ${fieldPositions.course.color}; font-weight: bold;">
        ${certificate.course}
      </div>
      
      <div class="field" style="left: ${fieldPositions.organization.x}%; top: ${fieldPositions.organization.y}%; font-size: ${fieldPositions.organization.fontSize}px; color: ${fieldPositions.organization.color};">
        Issued by ${organization.name}
      </div>
      
      <div class="field" style="left: ${fieldPositions.date.x}%; top: ${fieldPositions.date.y}%; font-size: ${fieldPositions.date.fontSize}px; color: ${fieldPositions.date.color};">
        ${formatDate(certificate.issueDate)}
      </div>
      
      ${template.signature ? `<img src="${template.signature}" class="signature" alt="Signature">` : ''}
      
      <div class="field" style="left: ${fieldPositions.certificateId.x}%; top: ${fieldPositions.certificateId.y}%; font-size: ${fieldPositions.certificateId.fontSize}px; color: ${fieldPositions.certificateId.color};">
        Certificate ID: ${certificate.certificateId}
      </div>
      
      <img src="${certificate.qrCode}" class="qr-code" alt="QR Code">
    </div>
  </div>
</body>
</html>
  `;
};

/**
 * Save PDF to local storage and return URL
 */
export const savePDFLocally = async (pdfBuffer: Buffer, certificateId: string): Promise<string> => {
    const uploadsDir = path.join(process.cwd(), 'uploads', 'certificates');

    await fs.mkdir(uploadsDir, { recursive: true });

    const fileName = `${certificateId}.pdf`;
    const filePath = path.join(uploadsDir, fileName);

    await fs.writeFile(filePath, pdfBuffer);

    return `/uploads/certificates/${fileName}`;
};
