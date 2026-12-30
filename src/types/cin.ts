export type CinSegmentId =
  | 'listingStatus'
  | 'industryCode'
  | 'stateCode'
  | 'incorporationYear'
  | 'companyType'
  | 'registrationNumber';

export type ValidationErrorSegmentId = CinSegmentId | 'overall';

export type SegmentStatus = 'valid' | 'invalid' | 'missing' | 'warning';

export interface CinSegmentResult {
  id: CinSegmentId;
  label: string;
  shortLabel: string;
  positionLabel: string;
  startIndex: number;
  endIndex: number; // exclusive
  expectedLength: number;
  value: string;
  status: SegmentStatus;
  decodedValue: string;
  description: string;
  expectedRule: string;
}

export interface CinValidationError {
  segmentId: ValidationErrorSegmentId;
  title: string;
  message: string;
  position?: string;
  expected?: string;
  received?: string;
}

export interface DecodedCin {
  cin: string;
  listingStatusCode: string;
  listingStatusLabel: string;
  industryCode: string;
  industryDivision: string | null;
  stateCode: string;
  stateName: string | null;
  incorporationYear: string;
  companyAgeYears: number | null;
  companyTypeCode: string;
  companyTypeName: string | null;
  companyTypeDescription: string | null;
  registrationNumber: string;
}

export interface CinValidationResult {
  rawInput: string;
  normalizedInput: string;
  isValid: boolean;
  warnings: string[];
  errors: CinValidationError[];
  segments: CinSegmentResult[];
  decoded: DecodedCin | null;
  validatedAt: string;
}

export interface HistoryEntry {
  id: string;
  cin: string;
  isValid: boolean;
  errorCount: number;
  summary: string;
  validatedAt: string;
}

export interface StateCodeInfo {
  code: string;
  name: string;
  type: 'State' | 'Union Territory';
  note?: string;
}

export interface CompanyTypeInfo {
  code: string;
  name: string;
  description: string;
}

export interface ExampleCin {
  cin: string;
  label: string;
  note: string;
}
