// Product-specific terms, conditions, and requirements for the loan application wizard.
// Each product key matches the product.id from the loan products catalogue.
// Kenya Police DT SACCO specific products (from KPS application form KNPS/F074 Rev. 2023
// and Home Loan Application Requirements).

export const PRODUCT_TERMS = {
  // SECURED: Home Loan — KPS terms: 9% p.a., 20 years max tenure, KES 1,000 processing fee
  'home-loan': {
    productName: 'Home Loan',
    productClass: 'SECURED',
    interestRate: '9% p.a.',
    processingFee: 'KES 1,000 flat',
    insurance: 'Mortgage protection + property insurance + credit life',
    eligibility: [
      'Age 21–60 (max 70 at maturity)',
      'Employed 2+ years or self-employed 3+ years',
      'Monthly income KES 80,000+ (joint application allowed)',
      '10–20% deposit required',
      'Property in approved locations',
      'Clean CRB record',
      'Property valued at 130% of loan amount minimum',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Sale agreement / construction contract',
      'Property valuation report (SACCO panel valuer)',
      'Title deed search / lease documents',
      'Approved building plans (for construction)',
      'Latest 6 months payslips/bank statements',
      'Proof of deposit',
      'Spouse consent (if joint application)',
    ],
    repayment: 'Monthly, reducing balance. Max 240 months (20 years). Early settlement: 1% fee.',
    collateral: 'Property being purchased/constructed (first charge)',
    guarantorRequired: true,
    guarantorMin: 1,
    guarantorMax: 3,
    termsAndConditions: `HOME LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. FACILITY DESCRIPTION
Long-term financing for purchase, construction, or renovation of residential property.

2. INTEREST AND FEES
- Interest rate: 9% per annum
- Processing fee: KES 1,000 flat
- Mortgage protection insurance: 0.35% p.a. of loan balance
- Property insurance with SACCO as loss payee
- Legal fees: SACCO panel advocates (borrower cost)
- Stamp duty: 4% (urban), 2% (rural) - purchase only
- Valuation fee: KES 20,000 (within Nairobi), KES 25,000-30,000 (outside Nairobi) - borrower cost

3. LOAN LIMITS
- Nairobi and environs: Maximum KES 4,000,000
- Rural areas: Maximum KES 3,000,000
- Maximum 80% of property value (90% for first-time buyers)
- Minimum 10% deposit (20% for commercial property)

4. SECURITY
- First legal charge over property
- Title deed deposited with SACCO
- Property insurance with SACCO as loss payee
- Mortgage protection insurance mandatory

5. REPAYMENT
- Maximum tenure: 20 years (240 months)
- Monthly installments via salary deduction (check-off) or standing order
- No early settlement penalty after 5 years

6. CONSTRUCTION LOANS (additional requirements)
- Approved building plans from county
- Structural drawings and BQ from registered professionals
- Quantity surveyor's report
- Stage payments tied to construction milestones

7. DEFAULT
- 3 consecutive missed payments: statutory notice
- 90 days arrears: charge realization proceedings
- Property sold via court auction if necessary`,
  },

  // UNSECURED: Jumbo Loan (108 months)
  'jumbo-loan': {
    productName: 'Jumbo Loan',
    productClass: 'UNSECURED',
    interestRate: '12% p.a. (fixed)',
    processingFee: '1% of loan amount (min KES 5,000)',
    insurance: 'Credit life insurance included',
    eligibility: [
      'Age 21–60',
      'Employed 2+ years',
      'Monthly net salary KES 100,000+',
      'Salary domiciled with KPS SACCO',
      'Clean credit history (CRB clearance)',
      'No existing loan arrears with SACCO',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Latest 3 months payslips',
      'Latest 3 months bank statements',
      'Employer confirmation letter',
    ],
    repayment: 'Monthly, equal installments via salary deduction. Early settlement: no penalty after 12 months.',
    collateral: 'None required (unsecured)',
    guarantorRequired: true,
    guarantorMin: 2,
    guarantorMax: 3,
    termsAndConditions: `JUMBO LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. LOAN PURPOSE
High-value facility for established members with substantial income for personal or development needs.

2. INTEREST AND FEES
- Interest rate: 12% per annum fixed on reducing balance
- Processing fee: 1% of loan amount (minimum KES 5,000)
- Credit life insurance premium included in monthly installment

3. REPAYMENT
- Repayment via monthly salary deduction (check-off)
- Maximum tenure: 108 months (9 years)
- Early repayment allowed without penalty after 12 months
- Late payment attracts 5% penalty on overdue amount

4. ELIGIBILITY
- Must be an active KPS SACCO member for 2+ years
- Monthly net salary of KES 100,000 or more
- Salary must be domiciled with KPS SACCO
- Good credit standing with no adverse CRB listing

5. DEFAULT AND RECOVERY
- 3 consecutive missed payments constitute default
- SACCO may offset against member deposits
- Guarantors will be called upon for recovery
- Legal action may be instituted at member's cost`,
  },

  // UNSECURED: Premier Loan (96 months)
  'premier-loan': {
    productName: 'Premier Loan',
    productClass: 'UNSECURED',
    interestRate: '12% p.a. (fixed)',
    processingFee: '1% of loan amount (min KES 3,000)',
    insurance: 'Credit life insurance included',
    eligibility: [
      'Age 21–60',
      'Employed 12+ months',
      'Monthly net salary KES 50,000+',
      'Salary domiciled with KPS SACCO',
      'Clean CRB record',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Latest 3 months payslips',
      'Latest 3 months bank statements',
      'Employer confirmation letter',
    ],
    repayment: 'Monthly, equal installments via salary deduction. Early settlement: no penalty after 12 months.',
    collateral: 'None required (unsecured)',
    guarantorRequired: true,
    guarantorMin: 1,
    guarantorMax: 2,
    termsAndConditions: `PREMIER LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. LOAN PURPOSE
Multi-purpose facility for salaried members with stable employment.

2. INTEREST AND FEES
- Interest rate: 12% per annum fixed
- Processing fee: 1% of loan amount (minimum KES 3,000)
- Credit life insurance included

3. REPAYMENT
- Monthly installments via salary deduction (check-off)
- Maximum tenure: 96 months (8 years)
- Early settlement allowed without penalty after 12 months`,
  },

  // UNSECURED: Mega Loan (84 months)
  'mega-loan': {
    productName: 'Mega Loan',
    productClass: 'UNSECURED',
    interestRate: '12% p.a. (fixed)',
    processingFee: '1% of loan amount (min KES 2,500)',
    insurance: 'Credit life insurance included',
    eligibility: [
      'Age 21–60',
      'Employed 12+ months',
      'Monthly net salary KES 40,000+',
      'Salary domiciled with KPS SACCO',
      'Clean CRB record',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Latest 3 months payslips',
      'Latest 3 months bank statements',
    ],
    repayment: 'Monthly, equal installments via salary deduction. Early settlement: no penalty after 12 months.',
    collateral: 'None required (unsecured)',
    guarantorRequired: true,
    guarantorMin: 1,
    guarantorMax: 2,
    termsAndConditions: `MEGA LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. LOAN PURPOSE
Multi-purpose facility for established members.

2. INTEREST AND FEES
- Interest rate: 12% per annum fixed
- Processing fee: 1% of loan amount (minimum KES 2,500)
- Credit life insurance included

3. REPAYMENT
- Monthly installments via salary deduction (check-off)
- Maximum tenure: 84 months (7 years)`,
  },

  // UNSECURED: Super Loan (72 months)
  'super-loan': {
    productName: 'Super Loan',
    productClass: 'UNSECURED',
    interestRate: '12% p.a. (fixed)',
    processingFee: '1% of loan amount (min KES 2,000)',
    insurance: 'Credit life insurance included',
    eligibility: [
      'Age 18–60',
      'Employed 6+ months',
      'Monthly net salary KES 30,000+',
      'Salary domiciled with KPS SACCO',
      'Clean CRB record',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Latest 3 months payslips',
      'Latest 3 months bank statements',
    ],
    repayment: 'Monthly, equal installments via salary deduction. Early settlement: no penalty after 12 months.',
    collateral: 'None required (unsecured)',
    guarantorRequired: true,
    guarantorMin: 1,
    guarantorMax: 2,
    termsAndConditions: `SUPER LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. LOAN PURPOSE
General purpose facility for members with regular income.

2. INTEREST AND FEES
- Interest rate: 12% per annum fixed
- Processing fee: 1% of loan amount (minimum KES 2,000)
- Credit life insurance included

3. REPAYMENT
- Monthly installments via salary deduction (check-off)
- Maximum tenure: 72 months (6 years)`,
  },

  // UNSECURED: Refinancing Loan (60 months)
  'refinancing-loan': {
    productName: 'Refinancing Loan',
    productClass: 'UNSECURED',
    interestRate: '12% p.a. (fixed)',
    processingFee: '1% of loan amount (min KES 2,000)',
    insurance: 'Credit life insurance included',
    eligibility: [
      'Age 21–60',
      'Employed 12+ months',
      'Existing loan with another institution or KPS SACCO',
      'Monthly net salary KES 30,000+',
      'Salary domiciled with KPS SACCO',
      'Clean CRB record',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Latest 3 months payslips',
      'Latest 3 months bank statements',
      'Loan statement from existing lender',
      'Settlement letter (if refinancing existing KPS loan)',
    ],
    repayment: 'Monthly, equal installments via salary deduction.',
    collateral: 'None required (unsecured)',
    guarantorRequired: true,
    guarantorMin: 1,
    guarantorMax: 2,
    termsAndConditions: `REFINANCING LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. LOAN PURPOSE
Refinance existing loan obligations from other institutions or KPS SACCO loans.

2. INTEREST AND FEES
- Interest rate: 12% per annum fixed
- Processing fee: 1% of loan amount (minimum KES 2,000)
- Credit life insurance included

3. REPAYMENT
- Monthly installments via salary deduction (check-off)
- Maximum tenure: 60 months (5 years)`,
  },

  // UNSECURED: Muslim Normal Loan (60 months)
  'muslim-normal-loan': {
    productName: 'Muslim Normal Loan',
    productClass: 'UNSECURED',
    interestRate: 'Profit-sharing (no interest)',
    processingFee: 'Administrative fee 1% of loan amount (min KES 1,000)',
    insurance: 'Takaful (Islamic credit life)',
    eligibility: [
      'Age 18–65',
      'Employed 12+ months or self-employed 2+ years',
      'Monthly income KES 20,000+',
      'Clean CRB record',
      'No existing loan arrears with SACCO',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Latest 3 months payslips or business financials',
      'Latest 3 months bank statements',
      'Proof of residence (utility bill)',
    ],
    repayment: 'Monthly, profit-sharing basis. Early settlement: no penalty after 12 months.',
    collateral: 'None required (unsecured)',
    guarantorRequired: true,
    guarantorMin: 1,
    guarantorMax: 2,
    termsAndConditions: `MUSLIM NORMAL LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. LOAN PURPOSE
Sharia-compliant multi-purpose loan using profit-sharing (murabaha) model — no interest charged.

2. FEES
- Administrative fee: 1% of loan amount (minimum KES 1,000)
- Takaful (Islamic credit life insurance) included

3. REPAYMENT
- Maximum tenure: 60 months
- Monthly installments via salary deduction or standing order
- Early settlement: no penalty after 12 months`,
  },

  // UNSECURED: Normal Loan (48 months)
  'normal-loan': {
    productName: 'Normal Loan',
    productClass: 'UNSECURED',
    interestRate: '13% p.a. (fixed)',
    processingFee: '1.5% of loan amount (min KES 1,000)',
    insurance: 'Credit life insurance included',
    eligibility: [
      'Age 18–65',
      'Employed 12+ months or self-employed 2+ years',
      'Monthly income KES 20,000+',
      'Clean CRB record',
      'No existing loan arrears with SACCO',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Latest 3 months payslips or business financials',
      'Latest 3 months bank statements',
      'Proof of residence (utility bill)',
    ],
    repayment: 'Monthly, reducing balance. Early settlement: 1% fee within first year.',
    collateral: 'None required (unsecured)',
    guarantorRequired: true,
    guarantorMin: 1,
    guarantorMax: 2,
    termsAndConditions: `NORMAL LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. LOAN PURPOSE
Multi-purpose loan for personal development, education, medical, home improvement, or debt consolidation.

2. INTEREST AND FEES
- Interest rate: 13% per annum fixed on reducing balance
- Processing fee: 1.5% of loan amount (minimum KES 1,000)
- Credit life insurance premium included

3. REPAYMENT
- Maximum tenure: 48 months
- Monthly installments via salary deduction or standing order
- Early settlement fee: 1% of outstanding balance within first 12 months
- No penalty after 12 months`,
  },

  // UNSECURED: Emergency Loan (24 months)
  'emergency-loan': {
    productName: 'Emergency Loan',
    productClass: 'UNSECURED',
    interestRate: '10% p.a. (fixed)',
    processingFee: '0.5% of loan amount (min KES 500)',
    insurance: 'Credit life insurance included',
    eligibility: [
      'Age 18–60',
      'Employed 6+ months',
      'Salary domiciled with KPS SACCO',
      'Net salary KES 15,000+',
      'Clean CRB record',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Latest 3 months payslips',
      'Letter of undertaking from employer',
    ],
    repayment: 'Single bullet payment on next payday or max 24 monthly installments.',
    collateral: 'None required (salary-secured)',
    guarantorRequired: false,
    guarantorMin: 0,
    guarantorMax: 1,
    termsAndConditions: `EMERGENCY LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. FACILITY DESCRIPTION
Short-term loan for emergency needs against next salary.

2. INTEREST AND FEES
- Interest rate: 10% per annum fixed
- Processing fee: 0.5% of loan amount (minimum KES 500)
- Credit life insurance included

3. REPAYMENT
- Maximum tenure: 24 months
- Automatic deduction from salary (check-off)
- Can be split into equal monthly installments`,
  },

  // UNSECURED: Muslim Emergency Loan (24 months)
  'muslim-emergency-loan': {
    productName: 'Muslim Emergency Loan',
    productClass: 'UNSECURED',
    interestRate: 'Profit-sharing (no interest)',
    processingFee: 'Administrative fee 0.5% of loan amount (min KES 500)',
    insurance: 'Takaful (Islamic credit life)',
    eligibility: [
      'Age 18–60',
      'Employed 6+ months',
      'Salary domiciled with KPS SACCO',
      'Net salary KES 15,000+',
      'Clean CRB record',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Latest 3 months payslips',
      'Letter of undertaking from employer',
    ],
    repayment: 'Single bullet payment on next payday or max 24 monthly installments.',
    collateral: 'None required (salary-secured)',
    guarantorRequired: false,
    guarantorMin: 0,
    guarantorMax: 1,
    termsAndConditions: `MUSLIM EMERGENCY LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. FACILITY DESCRIPTION
Sharia-compliant short-term loan for emergency needs — profit-sharing model, no interest.

2. FEES
- Administrative fee: 0.5% of loan amount (minimum KES 500)
- Takaful (Islamic credit life insurance) included

3. REPAYMENT
- Maximum tenure: 24 months
- Automatic deduction from salary (check-off)`,
  },

  // UNSECURED: School Fees Loan (12 months)
  'school-fees-loan': {
    productName: 'School Fees Loan',
    productClass: 'UNSECURED',
    interestRate: '11% p.a. (fixed)',
    processingFee: '1% of loan amount (min KES 1,000)',
    insurance: 'Credit life insurance included',
    eligibility: [
      'Age 18–60',
      'Employed 12+ months or self-employed 2+ years',
      'Monthly income KES 25,000+',
      'Admission letter from recognized institution',
      'Fee structure from institution',
      'Clean CRB record',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Admission letter',
      'Fee structure/invoice from institution',
      'Latest 3 months payslips/bank statements',
      'Academic certificates (for continuing students)',
    ],
    repayment: 'Monthly, reducing balance. Grace period of 3 months during study. Max 12 months.',
    collateral: 'None required (unsecured)',
    guarantorRequired: true,
    guarantorMin: 1,
    guarantorMax: 2,
    termsAndConditions: `SCHOOL FEES LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. PURPOSE
Financing tuition and related education expenses for member or dependents at recognized institutions.

2. INTEREST AND FEES
- Interest rate: 11% per annum fixed
- Processing fee: 1% (minimum KES 1,000)
- Credit life insurance included

3. REPAYMENT
- Grace period: 3 months after disbursement or course start
- Maximum tenure: 12 months
- Paid directly to institution where possible`,
  },

  // UNSECURED: Bima Loan (12 months)
  'bima-loan': {
    productName: 'Bima Loan',
    productClass: 'UNSECURED',
    interestRate: '10% p.a. (fixed)',
    processingFee: '0.5% of loan amount (min KES 500)',
    insurance: 'Credit life insurance included',
    eligibility: [
      'Age 18–60',
      'Active KPS SACCO member',
      'Monthly income KES 15,000+',
      'Clean CRB record',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Latest 3 months payslips or bank statements',
    ],
    repayment: 'Monthly, reducing balance. Max 12 months.',
    collateral: 'None required (unsecured)',
    guarantorRequired: false,
    guarantorMin: 0,
    guarantorMax: 1,
    termsAndConditions: `BIMA LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. LOAN PURPOSE
Short-term insurance premium financing for members needing to pay insurance premiums.

2. INTEREST AND FEES
- Interest rate: 10% per annum fixed
- Processing fee: 0.5% of loan amount (minimum KES 500)
- Credit life insurance included

3. REPAYMENT
- Maximum tenure: 12 months
- Monthly installments via salary deduction`,
  },

  // UNSECURED: Wezasha Groups Loan (KPS group-based lending)
  'wezasha-groups-loan': {
    productName: 'Wezasha Groups Loan',
    productClass: 'UNSECURED',
    interestRate: '12% p.a. (fixed)',
    processingFee: '1% of loan amount (min KES 1,000)',
    insurance: 'Credit life insurance included',
    eligibility: [
      'Age 18–60',
      'Active KPS SACCO member',
      'Group membership with registered Wezasha group',
      'Clean CRB record',
      'No existing loan arrears with SACCO',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Group registration certificate',
      'Latest 3 months bank statements',
      'Group constitution and by-laws',
    ],
    repayment: 'Monthly, equal installments via salary deduction or group contribution. Max 24 months.',
    collateral: 'None required (group guarantee)',
    guarantorRequired: true,
    guarantorMin: 2,
    guarantorMax: 5,
    termsAndConditions: `WEZASHA GROUPS LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. LOAN PURPOSE
Group-based lending facility for registered Wezasha (self-help) groups. Loans are accessed by individual members against group guarantee.

2. INTEREST AND FEES
- Interest rate: 12% per annum fixed on reducing balance
- Processing fee: 1% of loan amount (minimum KES 1,000)
- Credit life insurance included

3. REPAYMENT
- Repayment via monthly salary deduction (check-off) or group contribution
- Maximum tenure: 24 months
- Group members jointly guarantee repayment
- Late payment attracts 5% penalty on overdue amount`,
  },

  // UNSECURED: Wezasha Revised Loan (KPS digital/revised lending)
  'wezasha-revised-loan': {
    productName: 'Wezasha Revised Loan',
    productClass: 'UNSECURED',
    interestRate: '11% p.a. (fixed)',
    processingFee: '0.5% of loan amount (min KES 500)',
    insurance: 'Credit life insurance included',
    eligibility: [
      'Age 18–60',
      'Active KPS SACCO member',
      'Clean CRB record',
      'No existing loan arrears with SACCO',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Latest 3 months bank statements',
      'Letter of undertaking from employer',
    ],
    repayment: 'Monthly, equal installments via salary deduction (check-off). Max 12 months.',
    collateral: 'None required (salary-secured)',
    guarantorRequired: false,
    guarantorMin: 0,
    guarantorMax: 1,
    termsAndConditions: `WEZASHA REVISED LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. LOAN PURPOSE
Short-term digital/revised lending facility for KPS SACCO members needing quick access to credit.

2. INTEREST AND FEES
- Interest rate: 11% per annum fixed
- Processing fee: 0.5% of loan amount (minimum KES 500)
- Credit life insurance included

3. REPAYMENT
- Repayment via monthly salary deduction (check-off)
- Maximum tenure: 12 months
- Automatic deduction from salary`,
  },

  // SECURED: Asset Financing Loan (24 months)
  'asset-financing-loan': {
    productName: 'Asset Financing Loan',
    productClass: 'SECURED',
    interestRate: '14% p.a. (variable)',
    processingFee: '2% of loan amount (min KES 5,000)',
    insurance: 'Comprehensive insurance + credit life',
    eligibility: [
      'Age 21–65',
      'Asset registered in applicant\'s name or being purchased',
      'Clean CRB record',
      'Proof of income (payslips/bank statements)',
    ],
    requiredDocuments: [
      'National ID',
      'KRA PIN Certificate',
      'Asset logbook/title (original)',
      'Asset valuation report',
      'Comprehensive insurance certificate',
      'Proof of income (payslips/bank statements)',
    ],
    repayment: 'Monthly, reducing balance. Max 24 months. Early settlement: 1.5% fee.',
    collateral: 'Asset being financed (logbook/title deposited, joint registration)',
    guarantorRequired: false,
    guarantorMin: 0,
    guarantorMax: 1,
    termsAndConditions: `ASSET FINANCING LOAN - KENYA POLICE DT SACCO TERMS AND CONDITIONS

1. SECURITY
- Asset logbook/title deposited with SACCO
- Joint registration in SACCO and member names
- Asset must be comprehensively insured throughout loan term

2. INTEREST AND FEES
- Interest rate: 14% per annum variable
- Processing fee: 2% (minimum KES 5,000)
- Valuation fee borne by borrower
- Insurance premium borne by borrower

3. REPAYMENT
- Maximum tenure: 24 months
- Early settlement fee: 1.5% of outstanding balance

4. DEFAULT
- 2 consecutive missed payments: demand notice
- 60 days arrears: repossession proceedings`,
  },
};

// Helper function to get product terms by product ID
export function getProductTerms(productId) {
  return PRODUCT_TERMS[productId] || null;
}

// Helper function to check if product requires guarantors
export function requiresGuarantors(productId) {
  const terms = PRODUCT_TERMS[productId];
  return terms?.guarantorRequired ?? false;
}

// Helper function to get guarantor requirements
export function getGuarantorRequirements(productId) {
  const terms = PRODUCT_TERMS[productId];
  if (!terms) return { required: false, min: 0, max: 1 };
  return {
    required: terms.guarantorRequired ?? false,
    min: terms.guarantorMin ?? 0,
    max: terms.guarantorMax ?? 1,
  };
}
