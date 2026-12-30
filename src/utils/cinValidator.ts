import type {
  CinSegmentResult,
  CinValidationError,
  CinValidationResult,
  DecodedCin,
} from '../types/cin';
import {
  CIN_TOTAL_LENGTH,
  COMPANY_TYPE_MAP,
  LISTING_STATUS_MAP,
  MIN_INCORPORATION_YEAR,
  NIC_DIVISION_MAP,
  STATE_CODE_MAP,
} from './cinReference';

const ONLY_DIGITS = /^\d+$/;
const ONLY_LETTERS = /^[A-Z]+$/;

export function normalizeCin(rawInput: string): string {
  return rawInput.trim().toUpperCase();
}

function getSlice(value: string, start: number, end: number): string {
  if (start >= value.length) {
    return '';
  }
  return value.slice(start, Math.min(end, value.length));
}

function buildMissingMessage(label: string, expectedLength: number, actualLength: number): string {
  if (actualLength === 0) {
    return `Missing ${label.toLowerCase()}. Expected ${expectedLength} ${expectedLength === 1 ? 'character' : 'characters'}.`;
  }
  return `${label} is incomplete (${actualLength} of ${expectedLength} ${expectedLength === 1 ? 'character' : 'characters'} entered).`;
}

/**
 * Pure CIN format validator and decoder.
 * Validates structure only — does not query MCA or verify live company registration status.
 */
export function validateCin(rawInput: string): CinValidationResult {
  const validatedAt = new Date().toISOString();
  const trimmed = rawInput.trim();
  const normalizedInput = trimmed.toUpperCase();
  const currentYear = new Date().getFullYear();

  const errors: CinValidationError[] = [];
  const warnings: string[] = [];

  if (trimmed.length === 0) {
    const emptySegments = createEmptySegments();
    errors.push({
      segmentId: 'overall',
      title: 'No CIN entered',
      message: 'Please enter a 21-character Corporate Identification Number (CIN) to validate its format.',
      position: 'Characters 1–21',
      expected: '21 alphanumeric characters (e.g., U72200KA2015PTC082451)',
      received: 'Empty input',
    });

    return {
      rawInput,
      normalizedInput: '',
      isValid: false,
      warnings,
      errors,
      segments: emptySegments,
      decoded: null,
      validatedAt,
    };
  }

  // Note automatic trimming and uppercase conversion for transparency
  if (rawInput !== trimmed) {
    warnings.push('Leading or trailing spaces were trimmed automatically.');
  }
  if (trimmed !== normalizedInput) {
    warnings.push('Lowercase letters were converted to uppercase automatically. Official CINs are always uppercase.');
  }

  // Check for internal whitespace and unsupported non-alphanumeric characters independently
  const hasInternalWhitespace = /\s/.test(trimmed);
  const nonWhitespaceInvalid = normalizedInput.replace(/[A-Z0-9\s]/g, '');
  const hasUnsupportedChars = nonWhitespaceInvalid.length > 0;
  const segmentSource = normalizedInput.replace(/[^A-Z0-9]/g, '');

  if (hasInternalWhitespace) {
    errors.push({
      segmentId: 'overall',
      title: 'Contains unexpected spaces',
      message: 'Remove spaces inside the CIN. A valid CIN is written as a continuous 21-character string without spaces.',
      position: 'Full string',
      expected: 'No spaces between characters',
      received: trimmed,
    });
  }
  if (hasUnsupportedChars) {
    const invalidChars = Array.from(new Set(nonWhitespaceInvalid.split(''))).join(' ');
    errors.push({
      segmentId: 'overall',
      title: 'Contains unsupported characters',
      message: `Found invalid symbol(s): "${invalidChars}". Only uppercase English letters (A–Z) and digits (0–9) are allowed.`,
      position: 'Full string',
      expected: 'Letters A–Z and digits 0–9 only',
      received: invalidChars,
    });
  }

  // Length check
  if (normalizedInput.length !== CIN_TOTAL_LENGTH) {
    const diff = Math.abs(CIN_TOTAL_LENGTH - normalizedInput.length);
    const comparison =
      normalizedInput.length < CIN_TOTAL_LENGTH
        ? `${diff} ${diff === 1 ? 'character' : 'characters'} too short`
        : `${diff} ${diff === 1 ? 'character' : 'characters'} too long`;
    const extraTrailing =
      segmentSource.length > CIN_TOTAL_LENGTH
        ? ` Extra character(s) beyond position 21: "${segmentSource.slice(CIN_TOTAL_LENGTH)}".`
        : '';

    errors.push({
      segmentId: 'overall',
      title: `Invalid length (${normalizedInput.length} of ${CIN_TOTAL_LENGTH} characters)`,
      message: `A standard Indian CIN must be exactly ${CIN_TOTAL_LENGTH} characters long. Your input is ${comparison}.${extraTrailing}`,
      position: 'Characters 1–21',
      expected: `${CIN_TOTAL_LENGTH} characters`,
      received: `${normalizedInput.length} characters`,
    });
  }

  if (hasInternalWhitespace || hasUnsupportedChars) {
    warnings.push(
      'Individual segments below were inspected after temporarily ignoring spaces or symbols so you can still spot any other issues.'
    );
  }

  // Segment extraction (uses stripped alphanumeric source so spaces/hyphens don't shift indices)
  const listingVal = getSlice(segmentSource, 0, 1);
  const industryVal = getSlice(segmentSource, 1, 6);
  const stateVal = getSlice(segmentSource, 6, 8);
  const yearVal = getSlice(segmentSource, 8, 12);
  const companyTypeVal = getSlice(segmentSource, 12, 15);
  const regVal = getSlice(segmentSource, 15, 21);

  const segments: CinSegmentResult[] = [];

  // 1. Listing Status (Position 1)
  const listingInfo = LISTING_STATUS_MAP[listingVal];
  if (listingVal.length === 0) {
    segments.push({
      id: 'listingStatus',
      label: 'Listing Status',
      shortLabel: 'Listing',
      positionLabel: 'Char 1',
      startIndex: 0,
      endIndex: 1,
      expectedLength: 1,
      value: listingVal,
      status: 'missing',
      decodedValue: 'Not provided',
      description: 'First character indicates whether the company is listed or unlisted.',
      expectedRule: 'L (Listed) or U (Unlisted)',
    });
  } else if (listingInfo) {
    segments.push({
      id: 'listingStatus',
      label: 'Listing Status',
      shortLabel: 'Listing',
      positionLabel: 'Char 1',
      startIndex: 0,
      endIndex: 1,
      expectedLength: 1,
      value: listingVal,
      status: 'valid',
      decodedValue: listingInfo.label,
      description: listingInfo.description,
      expectedRule: 'L (Listed) or U (Unlisted)',
    });
  } else {
    errors.push({
      segmentId: 'listingStatus',
      title: `Invalid listing status ("${listingVal}")`,
      message: `The first character must be "L" (Listed) or "U" (Unlisted). "${listingVal}" is not a valid listing status prefix.`,
      position: 'Character 1',
      expected: 'L or U',
      received: listingVal,
    });
    segments.push({
      id: 'listingStatus',
      label: 'Listing Status',
      shortLabel: 'Listing',
      positionLabel: 'Char 1',
      startIndex: 0,
      endIndex: 1,
      expectedLength: 1,
      value: listingVal,
      status: 'invalid',
      decodedValue: 'Unrecognized code',
      description: 'Must be "L" for listed companies or "U" for unlisted companies.',
      expectedRule: 'L (Listed) or U (Unlisted)',
    });
  }

  // 2. Industry Code (Positions 2–6)
  const nicPrefix = industryVal.length >= 2 ? industryVal.slice(0, 2) : '';
  const nicDivision = nicPrefix ? NIC_DIVISION_MAP[nicPrefix] ?? null : null;
  if (industryVal.length < 5) {
    if (normalizedInput.length === CIN_TOTAL_LENGTH || industryVal.length > 0) {
      errors.push({
        segmentId: 'industryCode',
        title: 'Incomplete industry code',
        message: buildMissingMessage('Industry code', 5, industryVal.length),
        position: 'Characters 2–6',
        expected: '5 numeric digits (NIC code)',
        received: industryVal || 'Empty',
      });
    }
    segments.push({
      id: 'industryCode',
      label: 'Industry Code',
      shortLabel: 'Industry',
      positionLabel: 'Chars 2–6',
      startIndex: 1,
      endIndex: 6,
      expectedLength: 5,
      value: industryVal,
      status: industryVal.length === 0 ? 'missing' : 'invalid',
      decodedValue: 'Incomplete',
      description: 'Five-digit National Industrial Classification (NIC) code identifying the primary economic activity.',
      expectedRule: '5 numeric digits (0–9)',
    });
  } else if (!ONLY_DIGITS.test(industryVal)) {
    errors.push({
      segmentId: 'industryCode',
      title: `Invalid industry code ("${industryVal}")`,
      message: `Characters 2–6 represent the 5-digit NIC industry code and must contain digits only. Found non-numeric character(s) in "${industryVal}".`,
      position: 'Characters 2–6',
      expected: '5 numeric digits (e.g., 72200)',
      received: industryVal,
    });
    segments.push({
      id: 'industryCode',
      label: 'Industry Code',
      shortLabel: 'Industry',
      positionLabel: 'Chars 2–6',
      startIndex: 1,
      endIndex: 6,
      expectedLength: 5,
      value: industryVal,
      status: 'invalid',
      decodedValue: 'Non-numeric characters',
      description: 'The industry code must consist strictly of 5 digits based on the NIC classification.',
      expectedRule: '5 numeric digits (0–9)',
    });
  } else {
    if (!nicDivision) {
      warnings.push(
        `NIC division prefix "${nicPrefix}" is not listed in the standard NIC-2004 division lookup table. Verify the industry activity code if needed.`
      );
    }
    segments.push({
      id: 'industryCode',
      label: 'Industry Code',
      shortLabel: 'Industry',
      positionLabel: 'Chars 2–6',
      startIndex: 1,
      endIndex: 6,
      expectedLength: 5,
      value: industryVal,
      status: nicDivision ? 'valid' : 'warning',
      decodedValue: nicDivision ? `Division ${nicPrefix}` : '5-digit NIC code',
      description: nicDivision
        ? `${nicDivision} (matched from NIC division prefix "${nicPrefix}").`
        : `Format is valid (5 digits), though prefix "${nicPrefix}" is outside standard NIC-2004 division mappings.`,
      expectedRule: '5 numeric digits (0–9)',
    });
  }

  // 3. State Code (Positions 7–8)
  const stateInfo = STATE_CODE_MAP[stateVal];
  if (stateVal.length < 2) {
    if (stateVal.length > 0) {
      errors.push({
        segmentId: 'stateCode',
        title: 'Incomplete state code',
        message: buildMissingMessage('State code', 2, stateVal.length),
        position: 'Characters 7–8',
        expected: '2-letter MCA state/UT code (e.g., MH, DL, KA)',
        received: stateVal,
      });
    }
    segments.push({
      id: 'stateCode',
      label: 'State Code',
      shortLabel: 'State',
      positionLabel: 'Chars 7–8',
      startIndex: 6,
      endIndex: 8,
      expectedLength: 2,
      value: stateVal,
      status: stateVal.length === 0 ? 'missing' : 'invalid',
      decodedValue: 'Incomplete',
      description: 'Two-letter code representing the Indian state or union territory where the company is registered.',
      expectedRule: 'Valid 2-letter state/UT code',
    });
  } else if (!ONLY_LETTERS.test(stateVal)) {
    errors.push({
      segmentId: 'stateCode',
      title: `Invalid state code format ("${stateVal}")`,
      message: `Characters 7–8 must be 2 letters representing an Indian state or union territory (e.g., MH, KA, DL). Digits or symbols are not allowed.`,
      position: 'Characters 7–8',
      expected: '2 uppercase letters (A–Z)',
      received: stateVal,
    });
    segments.push({
      id: 'stateCode',
      label: 'State Code',
      shortLabel: 'State',
      positionLabel: 'Chars 7–8',
      startIndex: 6,
      endIndex: 8,
      expectedLength: 2,
      value: stateVal,
      status: 'invalid',
      decodedValue: 'Must be letters only',
      description: 'Characters 7–8 must be a valid 2-letter Indian state or union territory code.',
      expectedRule: 'Valid 2-letter state/UT code',
    });
  } else if (!stateInfo) {
    errors.push({
      segmentId: 'stateCode',
      title: `Unknown state code ("${stateVal}")`,
      message: `"${stateVal}" is not a recognized MCA state or union territory code. Check the State Codes reference table below (for example: MH, DL, KA, TN, GJ, WB).`,
      position: 'Characters 7–8',
      expected: 'Recognized 2-letter Indian state/UT code',
      received: stateVal,
    });
    segments.push({
      id: 'stateCode',
      label: 'State Code',
      shortLabel: 'State',
      positionLabel: 'Chars 7–8',
      startIndex: 6,
      endIndex: 8,
      expectedLength: 2,
      value: stateVal,
      status: 'invalid',
      decodedValue: 'Unrecognized state code',
      description: 'Does not match any known Indian state or union territory code used in CINs.',
      expectedRule: 'Valid 2-letter state/UT code',
    });
  } else {
    if (stateInfo.note) {
      warnings.push(`${stateInfo.code} (${stateInfo.name}): ${stateInfo.note}`);
    }
    segments.push({
      id: 'stateCode',
      label: 'State Code',
      shortLabel: 'State',
      positionLabel: 'Chars 7–8',
      startIndex: 6,
      endIndex: 8,
      expectedLength: 2,
      value: stateVal,
      status: 'valid',
      decodedValue: stateInfo.name,
      description: stateInfo.note
        ? `${stateInfo.type} · ${stateInfo.note}`
        : `${stateInfo.type} of registration under the Ministry of Corporate Affairs.`,
      expectedRule: 'Valid 2-letter state/UT code',
    });
  }

  // 4. Incorporation Year (Positions 9–12)
  const parsedYear = ONLY_DIGITS.test(yearVal) && yearVal.length === 4 ? Number(yearVal) : null;
  let companyAgeYears: number | null = null;

  if (yearVal.length < 4) {
    if (yearVal.length > 0) {
      errors.push({
        segmentId: 'incorporationYear',
        title: 'Incomplete incorporation year',
        message: buildMissingMessage('Incorporation year', 4, yearVal.length),
        position: 'Characters 9–12',
        expected: `4-digit year (${MIN_INCORPORATION_YEAR}–${currentYear})`,
        received: yearVal,
      });
    }
    segments.push({
      id: 'incorporationYear',
      label: 'Incorporation Year',
      shortLabel: 'Year',
      positionLabel: 'Chars 9–12',
      startIndex: 8,
      endIndex: 12,
      expectedLength: 4,
      value: yearVal,
      status: yearVal.length === 0 ? 'missing' : 'invalid',
      decodedValue: 'Incomplete',
      description: 'Four-digit calendar year in which the company was officially incorporated.',
      expectedRule: `4 digits (${MIN_INCORPORATION_YEAR}–${currentYear})`,
    });
  } else if (!ONLY_DIGITS.test(yearVal) || parsedYear === null) {
    errors.push({
      segmentId: 'incorporationYear',
      title: `Invalid incorporation year ("${yearVal}")`,
      message: `Characters 9–12 must be a 4-digit numeric year (e.g., 2015). Found non-numeric character(s) in "${yearVal}".`,
      position: 'Characters 9–12',
      expected: `4 numeric digits (${MIN_INCORPORATION_YEAR}–${currentYear})`,
      received: yearVal,
    });
    segments.push({
      id: 'incorporationYear',
      label: 'Incorporation Year',
      shortLabel: 'Year',
      positionLabel: 'Chars 9–12',
      startIndex: 8,
      endIndex: 12,
      expectedLength: 4,
      value: yearVal,
      status: 'invalid',
      decodedValue: 'Non-numeric year',
      description: 'Incorporation year must be strictly 4 numeric digits.',
      expectedRule: `4 digits (${MIN_INCORPORATION_YEAR}–${currentYear})`,
    });
  } else if (parsedYear < MIN_INCORPORATION_YEAR) {
    errors.push({
      segmentId: 'incorporationYear',
      title: `Incorporation year out of range (${parsedYear})`,
      message: `Year ${parsedYear} is earlier than ${MIN_INCORPORATION_YEAR}, when modern Indian company registration began. Please check digits 9–12.`,
      position: 'Characters 9–12',
      expected: `Year between ${MIN_INCORPORATION_YEAR} and ${currentYear}`,
      received: yearVal,
    });
    segments.push({
      id: 'incorporationYear',
      label: 'Incorporation Year',
      shortLabel: 'Year',
      positionLabel: 'Chars 9–12',
      startIndex: 8,
      endIndex: 12,
      expectedLength: 4,
      value: yearVal,
      status: 'invalid',
      decodedValue: `Before ${MIN_INCORPORATION_YEAR}`,
      description: `Expected a realistic year between ${MIN_INCORPORATION_YEAR} and ${currentYear}.`,
      expectedRule: `4 digits (${MIN_INCORPORATION_YEAR}–${currentYear})`,
    });
  } else if (parsedYear > currentYear) {
    errors.push({
      segmentId: 'incorporationYear',
      title: `Future incorporation year (${parsedYear})`,
      message: `Year ${parsedYear} is in the future (current year is ${currentYear}). A company cannot have an incorporation year that has not occurred yet.`,
      position: 'Characters 9–12',
      expected: `Year up to ${currentYear}`,
      received: yearVal,
    });
    segments.push({
      id: 'incorporationYear',
      label: 'Incorporation Year',
      shortLabel: 'Year',
      positionLabel: 'Chars 9–12',
      startIndex: 8,
      endIndex: 12,
      expectedLength: 4,
      value: yearVal,
      status: 'invalid',
      decodedValue: 'Future year',
      description: `Incorporation year cannot exceed the current calendar year (${currentYear}).`,
      expectedRule: `4 digits (${MIN_INCORPORATION_YEAR}–${currentYear})`,
    });
  } else {
    companyAgeYears = currentYear - parsedYear;
    const ageLabel =
      companyAgeYears === 0
        ? `Incorporated in ${parsedYear} (current year)`
        : companyAgeYears === 1
          ? `Approx. 1 year since incorporation year (${parsedYear}–${currentYear})`
          : `Approx. ${companyAgeYears} years since incorporation year (${parsedYear}–${currentYear})`;

    segments.push({
      id: 'incorporationYear',
      label: 'Incorporation Year',
      shortLabel: 'Year',
      positionLabel: 'Chars 9–12',
      startIndex: 8,
      endIndex: 12,
      expectedLength: 4,
      value: yearVal,
      status: 'valid',
      decodedValue: `${parsedYear}`,
      description: ageLabel,
      expectedRule: `4 digits (${MIN_INCORPORATION_YEAR}–${currentYear})`,
    });
  }

  // 5. Company Type / Ownership Code (Positions 13–15)
  const companyTypeInfo = COMPANY_TYPE_MAP[companyTypeVal];
  if (companyTypeVal.length < 3) {
    if (companyTypeVal.length > 0) {
      errors.push({
        segmentId: 'companyType',
        title: 'Incomplete company type code',
        message: buildMissingMessage('Company type code', 3, companyTypeVal.length),
        position: 'Characters 13–15',
        expected: '3-letter MCA type code (e.g., PTC, PLC, GOI, SGC)',
        received: companyTypeVal,
      });
    }
    segments.push({
      id: 'companyType',
      label: 'Company Type',
      shortLabel: 'Type',
      positionLabel: 'Chars 13–15',
      startIndex: 12,
      endIndex: 15,
      expectedLength: 3,
      value: companyTypeVal,
      status: companyTypeVal.length === 0 ? 'missing' : 'invalid',
      decodedValue: 'Incomplete',
      description: 'Three-letter ownership or legal classification code assigned by the MCA.',
      expectedRule: 'Valid 3-letter MCA code (e.g., PTC, PLC)',
    });
  } else if (!ONLY_LETTERS.test(companyTypeVal)) {
    errors.push({
      segmentId: 'companyType',
      title: `Invalid company type format ("${companyTypeVal}")`,
      message: `Characters 13–15 must be 3 uppercase letters indicating company classification (such as PTC or PLC). Digits or symbols are not permitted.`,
      position: 'Characters 13–15',
      expected: '3 uppercase letters (A–Z)',
      received: companyTypeVal,
    });
    segments.push({
      id: 'companyType',
      label: 'Company Type',
      shortLabel: 'Type',
      positionLabel: 'Chars 13–15',
      startIndex: 12,
      endIndex: 15,
      expectedLength: 3,
      value: companyTypeVal,
      status: 'invalid',
      decodedValue: 'Must be letters only',
      description: 'Company type code must be 3 letters with no digits or symbols.',
      expectedRule: 'Valid 3-letter MCA code (e.g., PTC, PLC)',
    });
  } else if (!companyTypeInfo) {
    errors.push({
      segmentId: 'companyType',
      title: `Unknown company type code ("${companyTypeVal}")`,
      message: `"${companyTypeVal}" is not a standard 3-letter MCA company type code. Common valid codes include PTC (Private), PLC (Public), GOI (Union Govt), SGC (State Govt), NPL (Not-for-Profit), and FTC (Foreign Subsidiary).`,
      position: 'Characters 13–15',
      expected: 'Recognized 3-letter MCA company type code',
      received: companyTypeVal,
    });
    segments.push({
      id: 'companyType',
      label: 'Company Type',
      shortLabel: 'Type',
      positionLabel: 'Chars 13–15',
      startIndex: 12,
      endIndex: 15,
      expectedLength: 3,
      value: companyTypeVal,
      status: 'invalid',
      decodedValue: 'Unrecognized type code',
      description: 'Does not match standard MCA ownership classification codes.',
      expectedRule: 'Valid 3-letter MCA code (e.g., PTC, PLC)',
    });
  } else {
    segments.push({
      id: 'companyType',
      label: 'Company Type',
      shortLabel: 'Type',
      positionLabel: 'Chars 13–15',
      startIndex: 12,
      endIndex: 15,
      expectedLength: 3,
      value: companyTypeVal,
      status: 'valid',
      decodedValue: companyTypeInfo.name,
      description: companyTypeInfo.description,
      expectedRule: 'Valid 3-letter MCA code (e.g., PTC, PLC)',
    });
  }

  // 6. Registration Number (Positions 16–21)
  if (regVal.length < 6) {
    if (regVal.length > 0) {
      errors.push({
        segmentId: 'registrationNumber',
        title: 'Incomplete registration number',
        message: buildMissingMessage('Registration number', 6, regVal.length),
        position: 'Characters 16–21',
        expected: '6 numeric digits (e.g., 019786)',
        received: regVal,
      });
    }
    segments.push({
      id: 'registrationNumber',
      label: 'Registration Number',
      shortLabel: 'Reg. No.',
      positionLabel: 'Chars 16–21',
      startIndex: 15,
      endIndex: 21,
      expectedLength: 6,
      value: regVal,
      status: regVal.length === 0 ? 'missing' : 'invalid',
      decodedValue: 'Incomplete',
      description: 'Six-digit unique serial number assigned by the Registrar of Companies (RoC).',
      expectedRule: '6 numeric digits (0–9)',
    });
  } else if (!ONLY_DIGITS.test(regVal)) {
    errors.push({
      segmentId: 'registrationNumber',
      title: `Invalid registration number ("${regVal}")`,
      message: `The last 6 characters must be digits only representing the sequential RoC registration number. Found non-numeric character(s) in "${regVal}".`,
      position: 'Characters 16–21',
      expected: '6 numeric digits (0–9)',
      received: regVal,
    });
    segments.push({
      id: 'registrationNumber',
      label: 'Registration Number',
      shortLabel: 'Reg. No.',
      positionLabel: 'Chars 16–21',
      startIndex: 15,
      endIndex: 21,
      expectedLength: 6,
      value: regVal,
      status: 'invalid',
      decodedValue: 'Non-numeric characters',
      description: 'The final 6 characters must be numeric digits only.',
      expectedRule: '6 numeric digits (0–9)',
    });
  } else {
    const isAllZeros = regVal === '000000';
    if (isAllZeros) {
      warnings.push(
        'Registration number "000000" passes format rules, though all-zero numbers are typically placeholders rather than issued RoC serial numbers.'
      );
    }
    segments.push({
      id: 'registrationNumber',
      label: 'Registration Number',
      shortLabel: 'Reg. No.',
      positionLabel: 'Chars 16–21',
      startIndex: 15,
      endIndex: 21,
      expectedLength: 6,
      value: regVal,
      status: isAllZeros ? 'warning' : 'valid',
      decodedValue: isAllZeros ? 'All-zero placeholder' : `Serial #${regVal}`,
      description: isAllZeros
        ? 'Format is valid (6 digits), but 000000 is usually not an active sequential registration number.'
        : 'Six-digit unique sequential number allotted by the Registrar of Companies (RoC).',
      expectedRule: '6 numeric digits (0–9)',
    });
  }

  const isValid = errors.length === 0;

  let decoded: DecodedCin | null = null;
  if (normalizedInput.length === CIN_TOTAL_LENGTH && isValid && listingInfo && stateInfo && companyTypeInfo) {
    decoded = {
      cin: normalizedInput,
      listingStatusCode: listingVal,
      listingStatusLabel: listingInfo.label,
      industryCode: industryVal,
      industryDivision: nicDivision,
      stateCode: stateVal,
      stateName: stateInfo.name,
      incorporationYear: yearVal,
      companyAgeYears,
      companyTypeCode: companyTypeVal,
      companyTypeName: companyTypeInfo.name,
      companyTypeDescription: companyTypeInfo.description,
      registrationNumber: regVal,
    };
  }

  return {
    rawInput,
    normalizedInput,
    isValid,
    warnings,
    errors,
    segments,
    decoded,
    validatedAt,
  };
}

function createEmptySegments(): CinSegmentResult[] {
  return [
    {
      id: 'listingStatus',
      label: 'Listing Status',
      shortLabel: 'Listing',
      positionLabel: 'Char 1',
      startIndex: 0,
      endIndex: 1,
      expectedLength: 1,
      value: '',
      status: 'missing',
      decodedValue: 'Not provided',
      description: 'First character indicates whether the company is listed (L) or unlisted (U).',
      expectedRule: 'L (Listed) or U (Unlisted)',
    },
    {
      id: 'industryCode',
      label: 'Industry Code',
      shortLabel: 'Industry',
      positionLabel: 'Chars 2–6',
      startIndex: 1,
      endIndex: 6,
      expectedLength: 5,
      value: '',
      status: 'missing',
      decodedValue: 'Not provided',
      description: 'Five-digit National Industrial Classification (NIC) code.',
      expectedRule: '5 numeric digits (0–9)',
    },
    {
      id: 'stateCode',
      label: 'State Code',
      shortLabel: 'State',
      positionLabel: 'Chars 7–8',
      startIndex: 6,
      endIndex: 8,
      expectedLength: 2,
      value: '',
      status: 'missing',
      decodedValue: 'Not provided',
      description: 'Two-letter code for the state or union territory of registration.',
      expectedRule: 'Valid 2-letter state/UT code',
    },
    {
      id: 'incorporationYear',
      label: 'Incorporation Year',
      shortLabel: 'Year',
      positionLabel: 'Chars 9–12',
      startIndex: 8,
      endIndex: 12,
      expectedLength: 4,
      value: '',
      status: 'missing',
      decodedValue: 'Not provided',
      description: 'Four-digit calendar year of company incorporation.',
      expectedRule: `4 digits (${MIN_INCORPORATION_YEAR}–${new Date().getFullYear()})`,
    },
    {
      id: 'companyType',
      label: 'Company Type',
      shortLabel: 'Type',
      positionLabel: 'Chars 13–15',
      startIndex: 12,
      endIndex: 15,
      expectedLength: 3,
      value: '',
      status: 'missing',
      decodedValue: 'Not provided',
      description: 'Three-letter ownership or legal classification code.',
      expectedRule: 'Valid 3-letter MCA code',
    },
    {
      id: 'registrationNumber',
      label: 'Registration Number',
      shortLabel: 'Reg. No.',
      positionLabel: 'Chars 16–21',
      startIndex: 15,
      endIndex: 21,
      expectedLength: 6,
      value: '',
      status: 'missing',
      decodedValue: 'Not provided',
      description: 'Six-digit RoC sequential registration number.',
      expectedRule: '6 numeric digits (0–9)',
    },
  ];
}

/**
 * Formats a CIN validation result into a clean plain-text report suitable for clipboard copying.
 */
export function formatResultsForCopy(result: CinValidationResult): string {
  const lines: string[] = [
    'CIN Checker — Format Validation Report',
    '======================================',
    `Input CIN: ${result.normalizedInput || '(empty)'}`,
    `Format Status: ${result.isValid ? 'VALID FORMAT' : `INVALID FORMAT (${result.errors.length} ${result.errors.length === 1 ? 'issue' : 'issues'})`}`,
    `Checked At: ${new Date(result.validatedAt).toLocaleString('en-IN')}`,
    '',
    'Component Breakdown:',
  ];

  for (const segment of result.segments) {
    lines.push(
      `- ${segment.label} (${segment.positionLabel}): ${segment.value || '—'} → ${segment.decodedValue} [${segment.status.toUpperCase()}]`
    );
    if (segment.id === 'industryCode' && segment.status === 'valid') {
      lines.push(`  NIC Division: ${segment.description}`);
    }
  }

  if (result.errors.length > 0) {
    lines.push('', 'Issues Found:');
    for (const err of result.errors) {
      lines.push(`- ${err.title}: ${err.message}`);
    }
  }

  if (result.warnings.length > 0) {
    lines.push('', 'Notes:');
    for (const note of result.warnings) {
      lines.push(`- ${note}`);
    }
  }

  lines.push(
    '',
    'Disclaimer: Format and structure validation only. Official company name and active status must be verified directly with the Ministry of Corporate Affairs (MCA).'
  );

  return lines.join('\n');
}
