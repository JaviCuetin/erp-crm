
const { defineConfig, devices } = require('@playwright/test');

// Direcciones de los servicios.
const API_URL = process.env.API_URL || 'http://localhost:18081';
const BASE_URL = process.env.BASE_URL || 'http://localhost:18091';

module.exports = defineConfig({

    testDir: './tests',

    fullyParallel: true,

    forbidOnly: !!process.env.CI,

    retries: 0,

    workers: 2,

    timeout: 30000,

    outputDir: '../informes/playwright/resultados',

    // Informes automatizados.
    reporter: [

        ['list'],

        ['html', {
            outputFolder: '../informes/playwright/html',
            open: 'never'
        }],

        ['junit', {
            outputFile: '../informes/playwright/junit.xml'
        }]
    ],

    // Evidencias en caso de fallo.
    use: {

        trace: 'retain-on-failure',

        screenshot: 'only-on-failure',

        video: 'retain-on-failure'
    },

    projects: [

        {
            name: 'api',

            testMatch: [
                '**/api.spec.js',
                '**/crud.spec.js'
            ],

            use: {
                baseURL: API_URL
            }
        },

        {
            name: 'chromium',

            testMatch: '**/dashboard.spec.js',

            use: {
                ...devices['Desktop Chrome'],
                baseURL: BASE_URL
            }
        }
    ]
});
