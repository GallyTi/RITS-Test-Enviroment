// seed.mts
import { createClient } from '@supabase/supabase-js';

// ZMENA: Importujeme naše centrálne typy
import { TestCase as AppTestCase, TestStep } from './src/types/index.js';
import { MOCK_TEST_CASES } from './src/data/mock-tests.js';

const supabaseUrl = 'https://owuioizbolxffomdkumu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im93dWlvaXpib2x4ZmZvbWRrdW11Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTMxNDk4OSwiZXhwIjoyMDc0ODkwOTg5fQ.8WiuxUOorc2koSLUrDyijbW-TaFGK8D3_Mx1Dif-v5U'; // !!! VLOŽ SVOJ SERVICE_ROLE KĽÚČ ZNOVU SEM !!!
const supabase = createClient(supabaseUrl, supabaseKey);

// ZMENA: Používame naimportovaný typ
const testCasesToSeed: AppTestCase[] = MOCK_TEST_CASES;

async function seedData() {
    console.log('Starting to seed data...');

    console.log('Deleting existing data...');
    await supabase.from('test_steps').delete().neq('id', 0);
    await supabase.from('test_cases').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('Old data deleted.');

    // ZMENA: Používame novú, správne otypovanú premennú
    for (const testCase of testCasesToSeed) {
        console.log(`Inserting test case: ${testCase.title}`);
        const { data: insertedCase, error: caseError } = await supabase
            .from('test_cases')
            .insert({
                title: testCase.title,
                description: testCase.description,
                responsible: testCase.responsible,
                status: testCase.status,
                date_completed: testCase.dateCompleted,
            })
            .select()
            .single();

        if (caseError) {
            console.error('Error inserting test case:', caseError.message);
            continue;
        }

        if (testCase.steps && testCase.steps.length > 0) {
            // ZMENA: Tu už TypeScript presne vie, že 'step' je typu TestStep
            const stepsToInsert = testCase.steps.map((step: TestStep) => ({
                test_case_id: insertedCase.id,
                description: step.description,
                expected_result: step.expectedResult,
                status: step.status,
                notes: step.notes,
                image_gallery: step.imageGallery,
                history: step.history,
            }));

            console.log(`Inserting ${stepsToInsert.length} steps for case ID ${insertedCase.id}...`);
            const { error: stepsError } = await supabase
                .from('test_steps')
                .insert(stepsToInsert);

            if (stepsError) {
                console.error('Error inserting steps:', stepsError.message);
            }
        }
    }
    console.log('Seeding finished successfully!');
}

seedData().catch(console.error);