import { TestCase } from "@/types";
import { SerializedEditorState, SerializedParagraphNode, SerializedTextNode, SerializedRootNode } from "lexical";

const generateJson = (text: string): SerializedEditorState => {
  const textNode: SerializedTextNode = {
    detail: 0,
    format: 0,
    mode: "normal",
    style: "",
    text: text,
    type: "text",
    version: 1
  };

  const paragraphNode: SerializedParagraphNode = {
    children: [textNode],
    direction: null,
    format: '',
    indent: 0,
    type: "paragraph",
    version: 1,
    textFormat: 0,
    textStyle: '',
  };

  const rootNode: SerializedRootNode = {
      children: [paragraphNode],
      direction: null,
      format: '',
      indent: 0,
      type: 'root',
      version: 1,
  }

  return {
    root: rootNode
  };
};

export const MOCK_TEST_CASES: TestCase[] = [
  {
    id: "ITC_953",
    title: "ITC_953_WET_Delivery_confirmation_Rebranding_Domestic_INT",
    description: "Testovanie potvrdenia dodávky s rebrandingom pre domáce a medzinárodné materiály.",
    description_json: generateJson("Testovanie potvrdenia dodávky s rebrandingom pre domáce a medzinárodné materiály."),
    responsible: "Vitek Tomas",
    status: 'Failed',
    dateCompleted: "2025-09-24T11:15:00Z",
    steps: [
      {
        id: 1,
        description: "Create LOG docs - 1x DelNote (= SeS1), 1x ShipmDoc (= SeS1)",
        description_json: generateJson("Create LOG docs - 1x DelNote (= SeS1), 1x ShipmDoc (= SeS1)"),
        expectedResult: "LOG docs created in GOB",
        expected_result_json: generateJson("LOG docs created in GOB"),
        status: 'Passed',
        assignee_id: 'vitek.tomas',
        updated_at: "2025-09-24T10:05:00Z",
        updated_by: "Vitek Tomas",
        imageGallery: [{ id: 'img-1-1', url: '/screenshots/step-1-1.png', caption: 'GOB document creation' }]
      },
      {
        id: 2,
        description: "Start delivery on POS on SeS 1",
        description_json: generateJson("Start delivery on POS on SeS 1"),
        expectedResult: "Delivery monitoring started in POS",
        expected_result_json: generateJson("Delivery monitoring started in POS"),
        status: 'Passed',
        assignee_id: 'vitek.tomas',
        updated_at: "2025-09-24T10:30:00Z",
        updated_by: "Vitek Tomas",
        imageGallery: [{ id: 'img-1-2', url: '/screenshots/step-1-2.png', caption: 'POS delivery monitoring' }]
      },
      {
        id: 3,
        description: "Wet product sale on POS on SeS 1",
        description_json: generateJson("Wet product sale on POS on SeS 1"),
        expectedResult: "Sales transactions done",
        expected_result_json: generateJson("Sales transactions done"),
        status: 'Passed',
        assignee_id: 'vitek.tomas',
        updated_at: "2025-09-24T11:00:00Z",
        updated_by: "Vitek Tomas",
      },
      {
        id: 4,
        description: "IDoc check - iDoc type: ZSSR_CONFLOAD",
        description_json: generateJson("IDoc check - iDoc type: ZSSR_CONFLOAD"),
        expectedResult: "DelConf iDoc sent to Logistics and processed",
        expected_result_json: generateJson("DelConf iDoc sent to Logistics and processed"),
        status: 'Failed',
        assignee_id: 'vitek.tomas',
        updated_at: "2025-09-24T11:15:00Z",
        updated_by: "Vitek Tomas",
        notes: "IDoc sa zasekol v stave 51. Kontaktovaný SAP PO tím, chyba je v mapovaní nového materiálu. Očakávaná oprava v nasledujúcom release.",
        history: [
          { timestamp: "2025-09-24T11:15:00Z", change: "Status changed from 'In Progress' to 'Failed'", user: "Vitek Tomas" }
        ],
        imageGallery: [
            { id: 'img-1-4', url: '/screenshots/step-1-4.png', caption: 'IDoc error screen' },
            { id: 'img-2-1', url: '/screenshots/step-1-1.png', caption: 'Related report' }
        ]
      },
      {
        id: 5,
        description: "Check the Shipment (Delivery) status (5 or 6)",
        description_json: generateJson("Check the Shipment (Delivery) status (5 or 6)"),
        expectedResult: "Shipment status checked and correct",
        expected_result_json: generateJson("Shipment status checked and correct"),
        status: 'Not Started',
        assignee_id: null,
        updated_at: null,
        updated_by: null,
      }
    ],
    category: "WET",
    failureReason: "IDoc stuck",
    updated_at: "2025-09-24T11:15:00Z",
    updated_by: "Vitek Tomas",
    created_by: "Vitek Tomas",
  },
  {
    id: "ITC_954_SMOKE_TEST",
    title: "ITC_954_SMOKE_TEST_End_of_day_procedures",
    description: "Základný smoke test pre procesy na konci dňa.",
    description_json: generateJson("Základný smoke test pre procesy na konci dňa."),
    responsible: "Olbert Matus",
    status: 'Passed',
    dateCompleted: "2025-09-23T15:00:00Z",
    steps: [
       {
        id: 1,
        description: "Run end-of-day report",
        description_json: generateJson("Run end-of-day report"),
        expectedResult: "Report generated without errors",
        expected_result_json: generateJson("Report generated without errors"),
        status: 'Passed',
        assignee_id: 'olbert.matus',
        updated_at: "2025-09-23T14:30:00Z",
        updated_by: "Olbert Matus",
        imageGallery: [{ id: 'img-1-2', url: '/screenshots/step-1-2.png', caption: 'POS delivery monitoring' }],
      },
      {
        id: 2,
        description: "Verify financial reconciliation",
        description_json: generateJson("Verify financial reconciliation"),
        expectedResult: "All transactions reconciled",
        expected_result_json: generateJson("All transactions reconciled"),
        status: 'Passed',
        assignee_id: 'olbert.matus',
        updated_at: "2025-09-23T15:00:00Z",
        updated_by: "Olbert Matus",
      }
    ],
    category: "SMOKE",
    failureReason: null,
    updated_at: "2025-09-23T15:00:00Z",
    updated_by: "Olbert Matus",
    created_by: "Olbert Matus",
  }
];
