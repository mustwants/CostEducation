import type { ExpenseCategory } from '../types/scenario'

export const usStates = [
  ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'], ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'], ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'], ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'], ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'], ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'], ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'], ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'], ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'], ['DC', 'District of Columbia'],
] as const

export const expenseCatalog: Record<ExpenseCategory, readonly string[]> = {
  Occupancy: ['Base Rent', 'Common Area Maintenance', 'Property Tax Pass-Through', 'Trash', 'Pest Control', 'Grease Trap', 'Repairs', 'Building Maintenance'],
  Utilities: ['Electricity', 'Natural Gas', 'Water', 'Sewer', 'Internet', 'Telephone', 'Waste Disposal'],
  'Food & Consumables': ['Food Ingredients', 'Cooking Oil', 'Condiments', 'Napkins', 'Packaging', 'Gloves', 'Cleaning Consumables', 'Food Waste', 'Spoilage', 'Employee Meals', 'Inventory Shrinkage'],
  Insurance: ['General Liability', 'Commercial Property', "Workers' Compensation", 'Business Interruption', 'Employment Practices Liability', 'Cyber Insurance', 'Commercial Auto', 'Liquor Liability', 'Umbrella / Excess'],
  Cleaning: ['Janitorial Labor', 'Chemicals', 'Dishwashing Chemicals', 'Paper Products', 'Towels', 'Hood Cleaning', 'Grease Trap Cleaning', 'Pest Control', 'Deep Cleaning', 'Restroom Supplies'],
  Maintenance: ['Refrigeration', 'Freezers', 'Ice Maker', 'HVAC', 'Cooking Equipment', 'Plumbing', 'Electrical', 'Furniture', 'POS Equipment', 'Smallwares', 'Preventive Maintenance', 'Emergency Repair Reserve'],
  'Technology & Professional': ['POS Software', 'Accounting', 'Payroll Processing', 'Bookkeeping', 'Legal', 'Licenses', 'Permits', 'Website', 'Internet Services', 'Other'],
}
