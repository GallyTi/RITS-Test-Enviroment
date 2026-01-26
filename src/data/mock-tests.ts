import { TestCase } from "@/types";

export const MOCK_TEST_CASES: TestCase[] = [
  {
    id: "ITC_953",
    title: "ITC_953_WET_Delivery_confirmation_Rebranding_Domestic_INT",
    description: "Testovanie potvrdenia dodávky s rebrandingom pre domáce a medzinárodné materiály.",
    responsible: "Vitek Tomas",
    status: 'Failed',
    dateCompleted: "2025-09-24T11:15:00Z",
    updated_at: null,
    updated_by: null,
    created_by: null,
    description_json: null,
    category: "Logistics",
    failureReason: "IDoc error",
    steps: [
      {
        id: 1,
        description: "Create LOG docs - 1x DelNote (= SeS1), 1x ShipmDoc (= SeS1)",
        expectedResult: "LOG docs created in GOB",
        status: 'Passed',
        imageGallery: [{ id: 'img-1-1', url: '/screenshots/step-1-1.png', caption: 'GOB document creation' }],
        assignee_id: null,
        updated_at: null,
        updated_by: null,
        description_json: null,
        expected_result_json: null
      },
      {
        id: 2,
        description: "Start delivery on POS on SeS 1",
        expectedResult: "Delivery monitoring started in POS",
        status: 'Passed',
        imageGallery: [{ id: 'img-1-2', url: '/screenshots/step-1-2.png', caption: 'POS delivery monitoring' }],
        assignee_id: null,
        updated_at: null,
        updated_by: null,
        description_json: null,
        expected_result_json: null
      },
      {
        id: 3,
        description: "Wet product sale on POS on SeS 1",
        expectedResult: "Sales transactions done",
        status: 'Passed',
        // Tento krok nemá obrázky
        assignee_id: null,
        updated_at: null,
        updated_by: null,
        description_json: null,
        expected_result_json: null
      },
      {
        id: 4,
        description: "IDoc check - iDoc type: ZSSR_CONFLOAD",
        expectedResult: "DelConf iDoc sent to Logistics and processed",
        status: 'Failed',
        notes: "IDoc sa zasekol v stave 51. Kontaktovaný SAP PO tím, chyba je v mapovaní nového materiálu. Očakávaná oprava v nasledujúcom release.",
        history: [
          { timestamp: "2025-09-24T11:15:00Z", change: "Status changed from 'In Progress' to 'Failed'", user: "Vitek Tomas" }
        ],
        imageGallery: [
            { id: 'img-1-4', url: '/screenshots/step-1-4.png', caption: 'IDoc error screen' },
            { id: 'img-2-1', url: '/screenshots/step-1-1.png', caption: 'Related report' } // Príklad viacerých obrázkov
        ],
        assignee_id: null,
        updated_at: null,
        updated_by: null,
        description_json: null,
        expected_result_json: null
      },
      {
        id: 5,
        description: "Check the Shipment (Delivery) status (5 or 6)",
        expectedResult: "Shipment status checked and correct",
        status: 'Not Started',
        // Tento krok nemá obrázky
        assignee_id: null,
        updated_at: null,
        updated_by: null,
        description_json: null,
        expected_result_json: null
      }
    ]
  },
  {
    id: "ITC_954_SMOKE_TEST",
    title: "ITC_954_SMOKE_TEST_End_of_day_procedures",
    description: "Základný smoke test pre procesy na konci dňa.",
    responsible: "Olbert Matus",
    status: 'Passed',
    dateCompleted: "2025-09-23T15:00:00Z",
    updated_at: null,
    updated_by: null,
    created_by: null,
    description_json: null,
    category: "Smoke Test",
    failureReason: null,
    steps: [
       {
        id: 1,
        description: "Run end-of-day report",
        expectedResult: "Report generated without errors",
        status: 'Passed',
        imageGallery: [{ id: 'img-1-2', url: '/screenshots/step-1-2.png', caption: 'POS delivery monitoring' }],
        assignee_id: null,
        updated_at: null,
        updated_by: null,
        description_json: null,
        expected_result_json: null
      },
      {
        id: 2,
        description: "Verify financial reconciliation",
        expectedResult: "All transactions reconciled",
        status: 'Passed',
        assignee_id: null,
        updated_at: null,
        updated_by: null,
        description_json: null,
        expected_result_json: null
      }
    ]
  }
];
