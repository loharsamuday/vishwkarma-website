/**
 * Photo Studio Preset Manager
 * Official government, passport, visa, exam, signature, and print specifications.
 */
(function(global) {
    'use strict';

    const PresetManager = {
        // Standard DPI levels
        DPIS: [72, 96, 150, 200, 300, 600],

        // Unit conversion multipliers (to inches)
        INCH_PER_MM: 1 / 25.4,
        INCH_PER_CM: 1 / 2.54,

        /**
         * Convert physical dimensions to pixels
         * Pixels = Physical Size (inches) * DPI
         */
        toPixels(value, unit, dpi = 300) {
            let inches = 0;
            switch (unit.toLowerCase()) {
                case 'mm':
                    inches = value / 25.4;
                    break;
                case 'cm':
                    inches = value / 2.54;
                    break;
                case 'in':
                case 'inch':
                case 'inches':
                    inches = value;
                    break;
                case 'px':
                default:
                    return Math.round(value);
            }
            return Math.round(inches * dpi);
        },

        /**
         * Convert pixels to physical dimensions
         */
        fromPixels(pixels, unit, dpi = 300) {
            const inches = pixels / dpi;
            switch (unit.toLowerCase()) {
                case 'mm':
                    return Number((inches * 25.4).toFixed(1));
                case 'cm':
                    return Number((inches * 2.54).toFixed(2));
                case 'in':
                case 'inch':
                case 'inches':
                    return Number(inches.toFixed(2));
                case 'px':
                default:
                    return Math.round(pixels);
            }
        },

        // Category 1: Passport Presets
        PASSPORTS: [
            {
                id: 'indian-passport',
                name: 'Indian Passport Print',
                country: 'India',
                widthMm: 35,
                heightMm: 45,
                widthIn: 1.38,
                heightIn: 1.77,
                defaultDpi: 300,
                widthPx: 413,
                heightPx: 531,
                bgColor: '#ffffff',
                bgName: 'Pure White or Light Off-White',
                headRatioMin: 0.70, // 70% to 80% face coverage
                headRatioMax: 0.80,
                minKb: 10,
                maxKb: 300,
                description: 'Official Passport Seva Kendra / Indian Passport requirements (35x45 mm, 70-80% face, white background).',
                guidelines: [
                    '35 mm wide by 45 mm high',
                    'Head height should be between 31 mm to 36 mm (70-80%)',
                    'Plain white or light off-white background',
                    'Both ears should be visible with natural facial expression'
                ]
            },
            {
                id: 'us-passport',
                name: 'US Passport & Visa (2x2")',
                country: 'United States',
                widthMm: 51,
                heightMm: 51,
                widthIn: 2.0,
                heightIn: 2.0,
                defaultDpi: 300,
                widthPx: 600,
                heightPx: 600,
                bgColor: '#ffffff',
                bgName: 'Pure White',
                headRatioMin: 0.50,
                headRatioMax: 0.69,
                minKb: 10,
                maxKb: 240,
                description: 'US State Department specifications (2x2 inches, 600x600 px min, 50-69% head height, white background).',
                guidelines: [
                    '2 x 2 inches (51 x 51 mm)',
                    'Square 1:1 aspect ratio',
                    'Head between 1 inch and 1 3/8 inches from bottom of chin to top of head',
                    'White or off-white background with zero shadows'
                ]
            },
            {
                id: 'schengen-passport',
                name: 'Schengen / EU Passport',
                country: 'Europe / Schengen',
                widthMm: 35,
                heightMm: 45,
                widthIn: 1.38,
                heightIn: 1.77,
                defaultDpi: 300,
                widthPx: 413,
                heightPx: 531,
                bgColor: '#f3f4f6',
                bgName: 'Light Gray or Plain White',
                headRatioMin: 0.70,
                headRatioMax: 0.80,
                minKb: 20,
                maxKb: 300,
                description: 'Standard European Schengen area format (35x45 mm, 32-36 mm head size).',
                guidelines: [
                    '35 mm width x 45 mm height',
                    'Close up of head and top of shoulders',
                    'Face must occupy 32 mm to 36 mm (70-80%)',
                    'Light gray or neutral light background'
                ]
            },
            {
                id: 'uk-passport',
                name: 'UK Passport',
                country: 'United Kingdom',
                widthMm: 35,
                heightMm: 45,
                widthIn: 1.38,
                heightIn: 1.77,
                defaultDpi: 300,
                widthPx: 413,
                heightPx: 531,
                bgColor: '#e5e7eb',
                bgName: 'Plain Light Grey or Cream',
                headRatioMin: 0.65,
                headRatioMax: 0.75,
                minKb: 10,
                maxKb: 250,
                description: 'HM Passport Office UK standards (35x45 mm, light grey background).',
                guidelines: [
                    '35 mm wide by 45 mm high',
                    'Head size 29 mm to 34 mm from chin to crown',
                    'Cream or plain light grey background (NOT white)'
                ]
            },
            {
                id: 'canada-passport',
                name: 'Canada Passport',
                country: 'Canada',
                widthMm: 50,
                heightMm: 70,
                widthIn: 1.97,
                heightIn: 2.76,
                defaultDpi: 300,
                widthPx: 591,
                heightPx: 827,
                bgColor: '#ffffff',
                bgName: 'Plain White or Light Colour',
                headRatioMin: 0.44,
                headRatioMax: 0.51,
                minKb: 20,
                maxKb: 350,
                description: 'Government of Canada Passport Program (50x70 mm, 31-36 mm face height).',
                guidelines: [
                    '50 mm wide by 70 mm high',
                    'Face length between 31 mm and 36 mm',
                    'Uniform plain white or light-coloured background'
                ]
            },
            {
                id: 'australia-passport',
                name: 'Australia Passport',
                country: 'Australia',
                widthMm: 35,
                heightMm: 45,
                widthIn: 1.38,
                heightIn: 1.77,
                defaultDpi: 300,
                widthPx: 413,
                heightPx: 531,
                bgColor: '#ffffff',
                bgName: 'Plain White or Light Grey',
                headRatioMin: 0.71,
                headRatioMax: 0.80,
                minKb: 20,
                maxKb: 300,
                description: 'Australian Passport Office specs (35x45 mm, 32-36 mm head length).',
                guidelines: [
                    '35 mm to 40 mm wide by 45 mm to 50 mm high',
                    'Face size from top of head to chin: 32 mm to 36 mm'
                ]
            }
        ],

        // Category 2: Visa Presets
        VISAS: [
            {
                id: 'us-visa',
                name: 'US Visa (DS-160)',
                country: 'United States',
                widthIn: 2.0,
                heightIn: 2.0,
                widthMm: 51,
                heightMm: 51,
                widthPx: 600,
                heightPx: 600,
                defaultDpi: 300,
                maxKb: 240,
                minKb: 10,
                bgColor: '#ffffff',
                description: 'US Embassy DS-160 online application (600x600 px min to 1200x1200 px max, 240 KB max, white bg).'
            },
            {
                id: 'schengen-visa',
                name: 'Schengen Visa',
                country: 'Schengen Area',
                widthMm: 35,
                heightMm: 45,
                widthPx: 413,
                heightPx: 531,
                defaultDpi: 300,
                maxKb: 250,
                bgColor: '#f3f4f6',
                description: 'Official Schengen Visa photo (35x45 mm, 70-80% face ratio, light background).'
            },
            {
                id: 'uk-visa',
                name: 'UK Visa & Immigration',
                country: 'United Kingdom',
                widthMm: 35,
                heightMm: 45,
                widthPx: 413,
                heightPx: 531,
                defaultDpi: 300,
                maxKb: 250,
                bgColor: '#e5e7eb',
                description: 'UK Visas and Immigration (UKVI) photo requirements (35x45 mm, cream/light grey).'
            },
            {
                id: 'canada-visa',
                name: 'Canada Visa (Temporary / PR)',
                country: 'Canada',
                widthMm: 35,
                heightMm: 45,
                widthPx: 413,
                heightPx: 531,
                defaultDpi: 300,
                maxKb: 240,
                bgColor: '#ffffff',
                description: 'IRCC Canada Visa photo requirements (35x45 mm, white background).'
            },
            {
                id: 'australia-visa',
                name: 'Australia Visa',
                country: 'Australia',
                widthMm: 35,
                heightMm: 45,
                widthPx: 413,
                heightPx: 531,
                defaultDpi: 300,
                maxKb: 300,
                bgColor: '#ffffff',
                description: 'Department of Home Affairs Australia (35x45 mm, 32-36mm face).'
            },
            {
                id: 'singapore-visa',
                name: 'Singapore Visa',
                country: 'Singapore',
                widthMm: 35,
                heightMm: 45,
                widthPx: 400,
                heightPx: 514,
                defaultDpi: 300,
                maxKb: 150,
                bgColor: '#ffffff',
                description: 'ICA Singapore requirements (35x45 mm, pure white background).'
            },
            {
                id: 'dubai-visa',
                name: 'Dubai / UAE Tourist Visa',
                country: 'United Arab Emirates',
                widthMm: 40,
                heightMm: 60,
                widthPx: 472,
                heightPx: 709,
                defaultDpi: 300,
                maxKb: 200,
                bgColor: '#ffffff',
                description: 'UAE Federal Authority for Identity & Citizenship (40x60 mm or 35x45 mm, white bg).'
            },
            {
                id: 'japan-visa',
                name: 'Japan Visa',
                country: 'Japan',
                widthMm: 45,
                heightMm: 45,
                widthPx: 531,
                heightPx: 531,
                defaultDpi: 300,
                maxKb: 200,
                bgColor: '#ffffff',
                description: 'Ministry of Foreign Affairs of Japan (45x45 mm square, white background).'
            },
            {
                id: 'china-visa',
                name: 'China Visa',
                country: 'China',
                widthMm: 33,
                heightMm: 48,
                widthPx: 390,
                heightPx: 567,
                defaultDpi: 300,
                maxKb: 120,
                bgColor: '#ffffff',
                description: 'Chinese Embassy & Consulates (33x48 mm, 28-33mm head height, pure white).'
            }
        ],

        // Category 3: Government ID Presets (Aadhaar & PAN)
        GOVT_IDS: [
            {
                id: 'aadhaar-photo',
                name: 'UIDAI Aadhaar Photo Update',
                widthMm: 35,
                heightMm: 45,
                widthPx: 200,
                heightPx: 240,
                defaultDpi: 200,
                minKb: 10,
                maxKb: 50,
                bgColor: '#ffffff',
                description: 'UIDAI Aadhaar Card update portal (200x240 px, strictly under 50 KB, clean white background).'
            },
            {
                id: 'pan-card-photo',
                name: 'PAN Card Photo (NSDL / UTIITSL)',
                widthCm: 2.5,
                heightCm: 3.5,
                widthPx: 213,
                heightPx: 213,
                defaultDpi: 300,
                minKb: 10,
                maxKb: 50,
                bgColor: '#ffffff',
                description: 'Official NSDL & UTIITSL PAN application (2.5x3.5 cm or 213x213 px at 300 DPI, strictly less than 50 KB).'
            }
        ],

        // Category 4: Competitive Examination Presets
        EXAMS: [
            {
                id: 'upsc-photo',
                name: 'UPSC (Civil Services / NDA / CDS)',
                widthPx: 350,
                heightPx: 350,
                minWidthPx: 350,
                minHeightPx: 350,
                maxWidthPx: 1000,
                maxHeightPx: 1000,
                defaultDpi: 300,
                minKb: 20,
                maxKb: 300,
                bgColor: '#ffffff',
                stampNameDate: true,
                description: 'UPSC One Time Registration (OTR): 350x350 px min, 20 KB to 300 KB, with mandatory Name & Date of Photo bar at bottom.'
            },
            {
                id: 'ssc-photo',
                name: 'SSC (CGL, CHSL, MTS, GD)',
                widthCm: 3.5,
                heightCm: 4.5,
                widthPx: 120,
                heightPx: 140,
                defaultDpi: 200,
                minKb: 20,
                maxKb: 50,
                bgColor: '#ffffff',
                description: 'Staff Selection Commission: 3.5x4.5 cm (about 120x140 px to 240x320 px), strictly 20 KB to 50 KB, clear white background without spectacles.'
            },
            {
                id: 'ibps-photo',
                name: 'IBPS / SBI / Banking Exams',
                widthPx: 200,
                heightPx: 230,
                defaultDpi: 200,
                minKb: 20,
                maxKb: 50,
                bgColor: '#ffffff',
                description: 'IBPS PO / Clerk / SO and SBI examinations: 200x230 px, 20 KB to 50 KB, light colored background.'
            },
            {
                id: 'nta-neet-jee',
                name: 'NTA (NEET / JEE / CUET)',
                widthCm: 3.5,
                heightCm: 4.5,
                widthPx: 413,
                heightPx: 531,
                defaultDpi: 300,
                minKb: 10,
                maxKb: 200,
                bgColor: '#ffffff',
                stampNameDate: true,
                description: 'National Testing Agency: 3.5x4.5 cm, 10 KB to 200 KB, 80% face coverage with white background, candidate name & photo date at bottom.'
            },
            {
                id: 'railway-rrb',
                name: 'Railway Recruitment Board (RRB)',
                widthMm: 35,
                heightMm: 45,
                widthPx: 240,
                heightPx: 320,
                defaultDpi: 200,
                minKb: 20,
                maxKb: 50,
                bgColor: '#ffffff',
                description: 'RRB NTPC, Group D, ALP: 35x45 mm (240x320 px), 20 KB to 50 KB, white/light background.'
            }
        ],

        // Category 5: Signature Presets
        SIGNATURES: [
            {
                id: 'ssc-signature',
                name: 'SSC Exam Signature',
                widthCm: 4.0,
                heightCm: 2.0,
                widthPx: 140,
                heightPx: 60,
                defaultDpi: 200,
                minKb: 10,
                maxKb: 20,
                description: 'SSC CGL/CHSL/MTS signature: 4.0 x 2.0 cm (140x60 px), strictly 10 KB to 20 KB, black or dark blue ink on white paper.'
            },
            {
                id: 'ibps-signature',
                name: 'IBPS / Banking Signature',
                widthPx: 140,
                heightPx: 60,
                defaultDpi: 200,
                minKb: 10,
                maxKb: 20,
                description: 'IBPS & SBI online portal: 140x60 px, strictly 10 KB to 20 KB, black ink on white paper (capital letters not accepted).'
            },
            {
                id: 'upsc-signature',
                name: 'UPSC Signature',
                widthPx: 350,
                heightPx: 350,
                minWidthPx: 350,
                minHeightPx: 350,
                maxWidthPx: 1000,
                maxHeightPx: 1000,
                defaultDpi: 300,
                minKb: 20,
                maxKb: 300,
                description: 'UPSC Online portal: 350x350 px min, 20 KB to 300 KB, clear scan on white background.'
            },
            {
                id: 'pan-signature',
                name: 'PAN Card Signature (NSDL / UTIITSL)',
                widthCm: 4.5,
                heightCm: 2.0,
                widthPx: 400,
                heightPx: 200,
                defaultDpi: 300,
                minKb: 5,
                maxKb: 20,
                description: 'NSDL & UTIITSL PAN application signature: 2.0x4.5 cm (400x200 px), strictly less than 20 KB.'
            },
            {
                id: 'nta-signature',
                name: 'NTA NEET / JEE Signature',
                widthCm: 3.5,
                heightCm: 1.5,
                widthPx: 280,
                heightPx: 120,
                defaultDpi: 200,
                minKb: 4,
                maxKb: 30,
                description: 'NTA NEET / JEE signature: 3.5x1.5 cm, strictly 4 KB to 30 KB, running handwriting.'
            }
        ],

        // Category 6: Standard Print Sheets
        PRINT_SHEETS: [
            {
                id: 'sheet-4x6',
                name: '4 x 6 inch Photo Paper (Standard)',
                widthIn: 4.0,
                heightIn: 6.0,
                widthMm: 102,
                heightMm: 152,
                dpi: 300,
                widthPx: 1200,
                heightPx: 1800,
                copiesDefault: 8,
                allowedCopies: [2, 4, 6, 8, 12, 16],
                description: 'Standard 4x6" (10x15 cm) postcard size photo paper. Ideal for 8 passport photos.'
            },
            {
                id: 'sheet-5x7',
                name: '5 x 7 inch Photo Paper',
                widthIn: 5.0,
                heightIn: 7.0,
                widthMm: 127,
                heightMm: 178,
                dpi: 300,
                widthPx: 1500,
                heightPx: 2100,
                copiesDefault: 12,
                allowedCopies: [4, 6, 8, 12, 15, 20],
                description: '5x7" photo paper for 12 to 15 passport photos.'
            },
            {
                id: 'sheet-6x8',
                name: '6 x 8 inch Photo Paper',
                widthIn: 6.0,
                heightIn: 8.0,
                widthMm: 152,
                heightMm: 203,
                dpi: 300,
                widthPx: 1800,
                heightPx: 2400,
                copiesDefault: 16,
                allowedCopies: [6, 8, 12, 16, 24],
                description: '6x8" photo studio print sheet.'
            },
            {
                id: 'sheet-a4',
                name: 'A4 Document Paper (210 x 297 mm)',
                widthMm: 210,
                heightMm: 297,
                widthIn: 8.27,
                heightIn: 11.69,
                dpi: 300,
                widthPx: 2480,
                heightPx: 3508,
                copiesDefault: 24,
                allowedCopies: [8, 16, 24, 32, 40],
                description: 'Standard A4 office & home printer paper.'
            },
            {
                id: 'sheet-a5',
                name: 'A5 Paper (148 x 210 mm)',
                widthMm: 148,
                heightMm: 210,
                widthIn: 5.83,
                heightIn: 8.27,
                dpi: 300,
                widthPx: 1748,
                heightPx: 2480,
                copiesDefault: 12,
                allowedCopies: [6, 8, 12, 16],
                description: 'A5 half-sheet paper.'
            },
            {
                id: 'sheet-letter',
                name: 'US Letter Paper (8.5 x 11 inch)',
                widthIn: 8.5,
                heightIn: 11.0,
                widthMm: 216,
                heightMm: 279,
                dpi: 300,
                widthPx: 2550,
                heightPx: 3300,
                copiesDefault: 24,
                allowedCopies: [8, 16, 24, 30],
                description: 'Standard US Letter printer paper.'
            }
        ],

        /**
         * Find preset by ID across all categories
         */
        getPresetById(id) {
            const all = [
                ...this.PASSPORTS,
                ...this.VISAS,
                ...this.GOVT_IDS,
                ...this.EXAMS,
                ...this.SIGNATURES,
                ...this.PRINT_SHEETS
            ];
            return all.find(p => p.id === id) || null;
        }
    };

    global.PresetManager = PresetManager;
})(typeof window !== 'undefined' ? window : this);
