import type { CompanyTypeInfo, ExampleCin, StateCodeInfo } from '../types/cin';

export const LISTING_STATUS_MAP: Record<string, { label: string; description: string }> = {
  L: {
    label: 'Listed',
    description: 'Equity shares or securities are listed on a recognized Indian stock exchange (such as NSE or BSE).',
  },
  U: {
    label: 'Unlisted',
    description: 'Shares are not publicly listed on a recognized stock exchange.',
  },
};

export const STATE_CODES: StateCodeInfo[] = [
  { code: 'AN', name: 'Andaman and Nicobar Islands', type: 'Union Territory' },
  { code: 'AP', name: 'Andhra Pradesh', type: 'State' },
  { code: 'AR', name: 'Arunachal Pradesh', type: 'State' },
  { code: 'AS', name: 'Assam', type: 'State' },
  { code: 'BR', name: 'Bihar', type: 'State' },
  { code: 'CG', name: 'Chhattisgarh', type: 'State' },
  { code: 'CH', name: 'Chandigarh', type: 'Union Territory' },
  {
    code: 'DD',
    name: 'Daman and Diu',
    type: 'Union Territory',
    note: 'Merged with Dadra and Nagar Haveli in 2020; legacy CINs retain DD.',
  },
  { code: 'DL', name: 'Delhi', type: 'Union Territory' },
  {
    code: 'DN',
    name: 'Dadra and Nagar Haveli',
    type: 'Union Territory',
    note: 'Merged with Daman and Diu in 2020; legacy CINs retain DN.',
  },
  { code: 'GA', name: 'Goa', type: 'State' },
  { code: 'GJ', name: 'Gujarat', type: 'State' },
  { code: 'HP', name: 'Himachal Pradesh', type: 'State' },
  { code: 'HR', name: 'Haryana', type: 'State' },
  { code: 'JH', name: 'Jharkhand', type: 'State' },
  { code: 'JK', name: 'Jammu and Kashmir', type: 'Union Territory' },
  { code: 'KA', name: 'Karnataka', type: 'State' },
  { code: 'KL', name: 'Kerala', type: 'State' },
  { code: 'LA', name: 'Ladakh', type: 'Union Territory' },
  { code: 'LD', name: 'Lakshadweep', type: 'Union Territory' },
  { code: 'MH', name: 'Maharashtra', type: 'State' },
  { code: 'ML', name: 'Meghalaya', type: 'State' },
  { code: 'MN', name: 'Manipur', type: 'State' },
  { code: 'MP', name: 'Madhya Pradesh', type: 'State' },
  { code: 'MZ', name: 'Mizoram', type: 'State' },
  { code: 'NL', name: 'Nagaland', type: 'State' },
  { code: 'OR', name: 'Odisha', type: 'State', note: 'Retains legacy code OR (formerly Orissa).' },
  { code: 'PB', name: 'Punjab', type: 'State' },
  { code: 'PY', name: 'Puducherry', type: 'Union Territory' },
  { code: 'RJ', name: 'Rajasthan', type: 'State' },
  { code: 'SK', name: 'Sikkim', type: 'State' },
  {
    code: 'TG',
    name: 'Telangana',
    type: 'State',
    note: 'Used in CINs issued under the TG prefix; TS is also encountered in some records.',
  },
  { code: 'TN', name: 'Tamil Nadu', type: 'State' },
  { code: 'TR', name: 'Tripura', type: 'State' },
  {
    code: 'TS',
    name: 'Telangana',
    type: 'State',
    note: 'Alternate state code used for Telangana alongside TG.',
  },
  { code: 'UK', name: 'Uttarakhand', type: 'State' },
  { code: 'UP', name: 'Uttar Pradesh', type: 'State' },
  {
    code: 'UR',
    name: 'Uttarakhand (formerly Uttaranchal)',
    type: 'State',
    note: 'Legacy code retained by older companies incorporated before the rename.',
  },
  { code: 'WB', name: 'West Bengal', type: 'State' },
];

export const STATE_CODE_MAP: Record<string, StateCodeInfo> = Object.fromEntries(
  STATE_CODES.map((entry) => [entry.code, entry])
);

export const COMPANY_TYPES: CompanyTypeInfo[] = [
  {
    code: 'PTC',
    name: 'Private Limited Company',
    description: 'Non-government company restricted in share transfer; includes One Person Companies (OPC) under the Companies Act.',
  },
  {
    code: 'PLC',
    name: 'Public Limited Company',
    description: 'Non-government company allowed to issue shares to the public (listed or unlisted).',
  },
  {
    code: 'GOI',
    name: 'Union Government Company',
    description: 'Company with majority ownership (51% or more) held by the Central Government of India.',
  },
  {
    code: 'SGC',
    name: 'State Government Company',
    description: 'Company with majority ownership (51% or more) held by one or more Indian State Governments.',
  },
  {
    code: 'NPL',
    name: 'Not-for-Profit Company (Section 8)',
    description: 'Charitable, educational, or social-objective company licensed under Section 8 (formerly Section 25).',
  },
  {
    code: 'FTC',
    name: 'Subsidiary of a Foreign Company',
    description: 'Indian subsidiary incorporated by a parent company registered outside India.',
  },
  {
    code: 'GAP',
    name: 'Guarantee and Association Company (Public)',
    description: 'Public company limited by guarantee rather than share capital.',
  },
  {
    code: 'GAT',
    name: 'Guarantee and Association Company (Private)',
    description: 'Private company limited by guarantee rather than share capital.',
  },
  {
    code: 'FLC',
    name: 'Financial Institution (Statutory)',
    description: 'Financial institution incorporated under an Act of Parliament or special government mandate.',
  },
  {
    code: 'ULT',
    name: 'Unlimited Company',
    description: 'Company where member liability is not limited by share capital or guarantee.',
  },
];

export const COMPANY_TYPE_MAP: Record<string, CompanyTypeInfo> = Object.fromEntries(
  COMPANY_TYPES.map((entry) => [entry.code, entry])
);

/**
 * NIC-2004 two-digit industry divisions commonly referenced in MCA CIN codes.
 * Note: MCA has historically mapped 5-digit industry codes to NIC-2004 (and later NIC-2008).
 */
export const NIC_DIVISION_MAP: Record<string, string> = {
  '01': 'Agriculture, hunting, and related service activities',
  '02': 'Forestry, logging, and related service activities',
  '05': 'Fishing and aquaculture',
  '10': 'Mining of coal, lignite, and peat',
  '11': 'Extraction of crude petroleum and natural gas',
  '12': 'Mining of uranium and thorium ores',
  '13': 'Mining of metal ores',
  '14': 'Other mining and quarrying',
  '15': 'Manufacture of food products and beverages',
  '16': 'Manufacture of tobacco products',
  '17': 'Manufacture of textiles',
  '18': 'Manufacture of wearing apparel and fur',
  '19': 'Tanning and dressing of leather; footwear',
  '20': 'Manufacture of wood and wood products',
  '21': 'Manufacture of paper and paper products',
  '22': 'Publishing, printing, and recorded media',
  '23': 'Manufacture of coke, refined petroleum, and nuclear fuel',
  '24': 'Manufacture of chemicals and chemical products',
  '25': 'Manufacture of rubber and plastics products',
  '26': 'Manufacture of other non-metallic mineral products',
  '27': 'Manufacture of basic metals',
  '28': 'Manufacture of fabricated metal products',
  '29': 'Manufacture of machinery and equipment',
  '30': 'Manufacture of office, accounting, and computing machinery',
  '31': 'Manufacture of electrical machinery and apparatus',
  '32': 'Manufacture of radio, TV, and communication equipment',
  '33': 'Manufacture of medical, precision, and optical instruments',
  '34': 'Manufacture of motor vehicles and trailers',
  '35': 'Manufacture of other transport equipment',
  '36': 'Manufacture of furniture and miscellaneous manufacturing',
  '37': 'Recycling',
  '40': 'Electricity, gas, steam, and hot water supply',
  '41': 'Collection, purification, and distribution of water',
  '45': 'Construction',
  '50': 'Sale, maintenance, and repair of motor vehicles',
  '51': 'Wholesale trade and commission trade',
  '52': 'Retail trade (except motor vehicles)',
  '55': 'Hotels and restaurants',
  '60': 'Land transport and pipeline transport',
  '61': 'Water transport',
  '62': 'Air transport',
  '63': 'Supporting and auxiliary transport activities; travel agencies',
  '64': 'Post and telecommunications',
  '65': 'Financial intermediation (banking, lending, and credit)',
  '66': 'Insurance and pension funding',
  '67': 'Activities auxiliary to financial intermediation',
  '70': 'Real estate activities',
  '71': 'Renting of machinery, equipment, and household goods',
  '72': 'Computer and related activities (IT & software)',
  '73': 'Research and development',
  '74': 'Other business activities (consulting, legal, accounting)',
  '75': 'Public administration and defence',
  '80': 'Education',
  '85': 'Health and social work',
  '90': 'Sewage, refuse disposal, and sanitation',
  '91': 'Activities of membership organisations',
  '92': 'Recreational, cultural, and sporting activities',
  '93': 'Other service activities',
  '95': 'Activities of private households as employers',
  '99': 'Extra-territorial organisations and bodies',
};

export const EXAMPLE_CINS: ExampleCin[] = [
  {
    cin: 'L17110MH1973PLC019786',
    label: 'Listed Public · Maharashtra',
    note: 'Illustrative format example for a listed textile/manufacturing public company',
  },
  {
    cin: 'U72200KA2015PTC082451',
    label: 'Unlisted Private IT · Karnataka',
    note: 'Illustrative format example for an unlisted software private limited company',
  },
  {
    cin: 'U65920DL2019SGC104821',
    label: 'State Govt Finance · Delhi',
    note: 'Illustrative format example for a state government financial entity',
  },
  {
    cin: 'U85110TN2021NPL041205',
    label: 'Not-for-Profit · Tamil Nadu',
    note: 'Illustrative format example for a Section 8 healthcare organisation',
  },
  {
    cin: 'U74999GJ2018FTC109314',
    label: 'Foreign Subsidiary · Gujarat',
    note: 'Illustrative format example for an Indian subsidiary of a foreign company',
  },
];

export const CIN_TOTAL_LENGTH = 21;
export const MIN_INCORPORATION_YEAR = 1850;
