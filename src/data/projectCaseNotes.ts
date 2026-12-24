export interface CaseNoteEvidencePair {
  term: string;
  detail: string;
}

export interface CaseNoteSourceLink {
  label: string;
  url: string;
}

export interface ProjectCaseNoteRecord {
  id: string;
  question: string;
  answer: string;
  evidence: readonly [CaseNoteEvidencePair, CaseNoteEvidencePair];
  /** Plain provenance note when no public source URL applies (e.g. Studio config). */
  provenance?: string;
  disclosureSummary: string;
  caveat: string;
  proposedLabel: string;
  proposedImprovement: string;
  sourceLinks: readonly CaseNoteSourceLink[];
}

const PROJECT_CASE_NOTES_LIST: readonly ProjectCaseNoteRecord[] = [
  {
    id: 'resume-parser',
    question: 'What does the agent return?',
    answer:
      'One Resume Parser agent uses FileReadTool to read {resume_path}. A single sequential Parse Resume task asks for nine top-level JSON fields as expected output. The playground below uses local samples.',
    evidence: [
      {
        term: 'Contact details',
        detail: 'name, email, phone.',
      },
      {
        term: 'Candidate background',
        detail:
          'skills, education, experience, certifications, projects, achievements.',
      },
    ],
    provenance:
      'Evidence: owner-supplied CrewAI Studio config (openai/gpt-4o-mini, delegation off, 1 agent, 1 task).',
    disclosureSummary: 'What if a field is missing?',
    caveat:
      'The prompt requests a nine-key structure, but requesting a schema does not prove every field was found in a given resume. The two groups above are editorial only; all nine keys remain top-level.',
    proposedLabel: 'Proposed next step (not deployed)',
    proposedImprovement:
      'Validate the returned keys and distinguish missing information from a confirmed empty list.',
    sourceLinks: [],
  },
  {
    id: 'loan-approval',
    question: 'Why should the test set use the training scale?',
    answer:
      'In the loan classification notebook, fitting a scaler twice can give the same feature value different meanings during training and evaluation.',
    evidence: [
      {
        term: 'Notebook today',
        detail:
          'StandardScaler runs fit_transform on training features and again on test features.',
      },
      {
        term: 'Proposed change',
        detail:
          'Fit on training features once. Apply transform to test features using those same training statistics.',
      },
    ],
    disclosureSummary: 'Why does the split matter?',
    caveat:
      'The notebook also fills missing values before splitting into train and test sets, which lets summary statistics from test rows influence preprocessing (reviewed in notebook cells 14, 21 and 29).',
    proposedLabel: 'Proposed improvement (not implemented)',
    proposedImprovement:
      'Split first, then fit imputation, encoding and scaling only on training data inside a reusable pipeline.',
    sourceLinks: [
      {
        label: 'Inspect preprocessing in the loan notebook',
        url: 'https://github.com/YogananthJ/loan_approval_prediction/blob/562751990cf5a291becb0968c9d5b98751ea508d/LoanApprovalPrediction/MlProject!.ipynb',
      },
    ],
  },
  {
    id: 'food-calorie',
    question: 'Can a photo tell us the calories in a serving?',
    answer:
      'The notebook predicts a food category and looks up an approximate value per gram. Estimating a serving total also requires the food’s weight.',
    evidence: [
      {
        term: 'Category lookup',
        detail: 'The notebook lists pizza at about 2.5 calories per gram.',
      },
      {
        term: 'Portion size',
        detail:
          'The image classifier does not weigh the slice, so the serving total remains unknown.',
      },
    ],
    disclosureSummary: 'What would a serving estimate need?',
    caveat:
      'As a hypothetical illustration only, entering 100 g at the 2.5 cal/g lookup rate gives about 250 calories. Recipes vary widely, and the lookup entry is separate from whether a test image was classified correctly (cells 9 and 56).',
    proposedLabel: 'Proposed extension (not implemented)',
    proposedImprovement:
      'Add optional portion-weight input so users can pair a predicted category with an explicit serving size.',
    sourceLinks: [
      {
        label: 'See the food lookup and prediction examples',
        url: 'https://github.com/YogananthJ/Food-Recognition-And-Calorie-Estimation/blob/18476b912991821f5ab585e64745ba8332b640cb/Food-Recognition-And-Calorie-Estimation/FoodRecognitionAndCalorieEstimation.ipynb',
      },
    ],
  },
  {
    id: 'event-platform',
    question: 'When does registration become a booking?',
    answer:
      'In the event registration flow, free events write a booking immediately, whereas paid checkout can begin before a paid booking exists.',
    evidence: [
      {
        term: 'Free event',
        detail:
          'The registration route creates a booking directly with payment status free.',
      },
      {
        term: 'Paid event',
        detail:
          'Registration creates a Stripe Checkout session. The completion webhook checks the payment identifier before creating a paid booking if absent.',
      },
    ],
    disclosureSummary: 'What if Stripe sends the event twice?',
    caveat:
      'The webhook handler returns early if a booking with that payment identifier already exists. That guard reduces duplicate writes on sequential retries, though it does not by itself guarantee exactly-once behavior under concurrent requests.',
    proposedLabel: 'Proposed next test (not executed)',
    proposedImprovement:
      'Deliver duplicate webhook events concurrently in a test environment and verify only one booking persists.',
    sourceLinks: [
      {
        label: 'Read the registration route',
        url: 'https://github.com/YogananthJ/Event_Management_Website/blob/98fae681f446db40d158f6a70b57973e0f15e9c7/app/api/events/%5Bid%5D/register/route.ts#L24-L37',
      },
      {
        label: 'Read the completion webhook',
        url: 'https://github.com/YogananthJ/Event_Management_Website/blob/98fae681f446db40d158f6a70b57973e0f15e9c7/app/api/stripe/webhook/route.ts#L21-L44',
      },
    ],
  },
  {
    id: 'supply-chain',
    question: 'Which products deserve a delivery review?',
    answer:
      'In the exported Power BI report, a product’s sales and its late-delivery rate answer different questions. Review them together to decide where to investigate.',
    evidence: [
      {
        term: 'Sales by product',
        detail: 'Which products account for more sales?',
      },
      {
        term: 'Late-delivery rate by product',
        detail:
          'Which products are late more often relative to their deliveries?',
      },
    ],
    disclosureSummary: 'How would you investigate a delay?',
    caveat:
      'Use page 1 for product views, page 2 for sales associated with late deliveries and page 3 for shipping status. These descriptive views highlight patterns rather than proving lost sales or predicting future delays.',
    proposedLabel: 'Proposed next step (not included)',
    proposedImprovement:
      'Inspect order-level scheduled versus actual shipping dates for flagged products to investigate root causes.',
    sourceLinks: [
      {
        label: 'Open the three-page Power BI report on GitHub',
        url: 'https://github.com/YogananthJ/Global_Supply_Chain_Analysis/blob/183ad575d99ea224e6f36a6b1634076ef708f02c/Global_supply_chain_analysis/GLOBAL%20SUPPLY%20CHAIN_DA.pdf',
      },
    ],
  },
];

const PROJECT_CASE_NOTES_MAP = new Map<string, ProjectCaseNoteRecord>(
  PROJECT_CASE_NOTES_LIST.map((note) => [note.id, note])
);

export const PROJECT_CASE_NOTE_IDS = PROJECT_CASE_NOTES_LIST.map((n) => n.id);

export function getProjectCaseNote(
  projectId: string
): ProjectCaseNoteRecord | undefined {
  return PROJECT_CASE_NOTES_MAP.get(projectId);
}
