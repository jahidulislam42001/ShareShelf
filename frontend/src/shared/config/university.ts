/**
 * The university this site serves. Opening ShareShelf at another one starts here:
 * departments and clubs are data, managed by administrators.
 */
export const university = {
  name: 'United International University',
  shortName: 'UIU',
  /** Student addresses use a subdomain per programme, such as bscse.uiu.ac.bd. */
  emailDomain: 'uiu.ac.bd',
  emailExample: 'name123456@bscse.uiu.ac.bd',
  /** Older IDs have 9 digits, newer ones have 10. All start with 0. */
  studentIdPattern: /^0\d{8,9}$/,
  studentIdHint: 'The 9 or 10 digits on your card.',
  disclaimer: 'ShareShelf is an independent project. It is not run or endorsed by United International University.',
} as const;

export const academicYears = ['1st year', '2nd year', '3rd year', '4th year', 'Masters'] as const;

export function isUniversityEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split('@')[1] ?? '';
  return domain === university.emailDomain || domain.endsWith(`.${university.emailDomain}`);
}
export const universityEmailMessage = `Use your university email. It ends in ${university.emailDomain}.`;
