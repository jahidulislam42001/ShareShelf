import { university } from '@/shared/config/university';
import { addDays, today } from '@/shared/lib/dates';
import type { AreaType, BorrowingStatus, Handover, ItemCondition, ItemVisibility, ListingStatus, Payment, PaymentMethod } from '@/shared/types/domain';
import type { AreaRow, BorrowingRow, Database, EventRow, ItemRow, MembershipRow, StudentRow, UserRow } from './db';

/** Password of every fictional account below. These accounts exist only in the simulated backend. */
export const DEMO_PASSWORD = 'Sharing-2026';
export const demoAccounts = [
  { label: 'Student', email: 'nadia@example.test' },
  { label: 'Student moderator', email: 'farhan@example.test' },
  { label: 'Admin', email: 'admin@example.test' },
];

/** Readable, stable ids in UUID shape, so links to seeded records survive a reset. */
const uid = (group: number, n: number) => `${String(group).padStart(8, '0')}-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ago = (days: number, hours = 0) => new Date(Date.now() - days * 86_400_000 - hours * 3_600_000).toISOString();
const ahead = (days: number, hour: number) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, 0, 0, 0); return d.toISOString(); };

const areaIds: Record<string, string> = {};
function areas(): AreaRow[] {
  const rows: AreaRow[] = [];
  const add = (key: string, name: string, type: AreaType, parent: string | null, description: string, extra: Partial<AreaRow> = {}) => {
    const id = uid(1, rows.length + 1);
    areaIds[key] = id;
    rows.push({ id, name, type, parentId: parent ? (areaIds[parent] ?? null) : null, description, active: true, centroid: null, joinPolicy: 'OPEN', rules: [], createdAt: ago(300), ...extra });
  };
  const rules = ['Meet on campus for every handover.', 'Return things on time and in the condition you received them.', 'Describe wear and damage honestly in your listing.'];
  const club = { rules: [...rules, 'This group is for club members.'], joinPolicy: 'APPROVAL_REQUIRED' as const };
  add('uiu', university.name, 'UNIVERSITY', null, 'The campus at United City, Madani Avenue, Badda, Dhaka.');
  add('cse', 'Computer Science & Engineering', 'DEPARTMENT', 'uiu', 'Calculators, dev boards, projectors and a lot of spare cables.', { rules });
  add('eee', 'Electrical & Electronic Engineering', 'DEPARTMENT', 'uiu', 'Lab tools, meters and everything for circuit projects.', { rules });
  add('ce', 'Civil Engineering', 'DEPARTMENT', 'uiu', 'Drawing sets, model-making tools and survey gear.', { rules });
  add('ds', 'Data Science', 'DEPARTMENT', 'uiu', 'Books, sensors and gadgets for data projects.', { rules });
  add('bba', 'Business Administration', 'DEPARTMENT', 'uiu', 'Presentation gear, event supplies and sports kits.', { rules });
  add('eco', 'Economics', 'DEPARTMENT', 'uiu', 'Textbooks and calculators for exam season.', { rules });
  add('eds', 'Environment & Development Studies', 'DEPARTMENT', 'uiu', 'Fieldwork gear and camping equipment.', { rules });
  add('msj', 'Media Studies & Journalism', 'DEPARTMENT', 'uiu', 'Cameras, microphones and tripods.', { rules });
  add('eng', 'English', 'DEPARTMENT', 'uiu', 'Novels, plays and course readers.', { rules });
  add('pharm', 'Pharmacy', 'DEPARTMENT', 'uiu', 'Lab coats, course books and study aids.', { rules });
  add('bge', 'Biotechnology & Genetic Engineering', 'DEPARTMENT', 'uiu', 'Lab basics and reference books.', { rules });
  add('photo', 'Photography Club', 'CLUB', 'uiu', 'Members lend each other lenses, lights and backdrops.', club);
  add('prog', 'Programming Club', 'CLUB', 'uiu', 'Keyboards, monitors and contest books.', club);
  add('debate', 'Debate Club', 'CLUB', 'uiu', 'Timers, microphones and formal wear for tournaments.', club);
  return rows;
}
const area = (key: string) => areaIds[key] ?? '';

/** Every ID below has 999 where the admission term goes, so they don’t match real ones. */
const people: [string, string, string | null, string, string, Partial<UserRow>?][] = [
  ['Nadia Rahman', 'nadia@example.test', 'cse', '3rd year', '0119990001', { bio: 'I lend my calculator and borrow almost everything else.' }],
  ['Farhan Kabir', 'farhan@example.test', 'cse', '4th year', '0119990002', { bio: 'Student moderator and weekend photographer.', role: 'MODERATOR' }],
  ['Samira Haque', 'admin@example.test', null, '', '', { bio: 'Checks student IDs and looks after the platform.', role: 'ADMIN' }],
  ['Tahmina Akter', 'tahmina@example.test', 'eee', '2nd year', '0219990004', { bio: 'Circuits on weekdays, baking on Fridays.' }],
  ['Imran Hossain', 'imran@example.test', 'cse', '4th year', '0119990005', { bio: 'I repair things for fun. Ask me about drills.' }],
  ['Sadia Islam', 'sadia@example.test', 'ce', '3rd year', '0319990006', { bio: 'Civil engineering student and guitar beginner.' }],
  ['Rafiq Chowdhury', 'rafiq@example.test', 'eng', 'Masters', '0419990007', { bio: 'Too many books, not enough shelf.' }],
  ['Maliha Noor', 'maliha@example.test', 'msj', '4th year', '0519990008', { bio: 'Filmmaker. My gear likes to travel.' }],
  ['Tanvir Ahmed', 'tanvir@example.test', 'bba', '2nd year', '0619990009', { bio: 'Cricket every weekend.' }],
  ['Jannat Ferdous', 'jannat@example.test', 'ds', '1st year', '0159990010', { bio: 'Maker, tinkerer, robotics fan.' }],
  ['Ayesha Siddika', 'ayesha@example.test', 'pharm', '1st year', '0719990011', { bio: 'New on campus.' }],
  ['Rakib Hasan', 'rakib@example.test', 'ce', '2nd year', '0319990012', { emailVerified: false }],
];
/** Not verified yet: Ayesha is waiting for a check, and Rakib sent nothing. */
const unverified: Record<number, StudentRow['status']> = { 11: 'PENDING', 12: 'MISSING' };
/** A drawn stand-in for the photo a student would upload. */
const samplePhoto = (name: string, id: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" font-family="sans-serif"><rect width="320" height="200" rx="14" fill="#fff6e0"/><path d="M0 14a14 14 0 0 1 14-14h292a14 14 0 0 1 14 14v30H0z" fill="#33427a"/><text x="18" y="29" fill="#fff" font-size="15" font-weight="700">SAMPLE STUDENT ID</text><rect x="18" y="62" width="82" height="104" rx="6" fill="#c9bfa8"/><circle cx="59" cy="100" r="19" fill="#8a5630"/><path d="M28 166c0-52 62-52 62 0z" fill="#33427a"/><text x="118" y="88" font-size="17" font-weight="700" fill="#0a1024">${name}</text><text x="118" y="114" font-size="14" fill="#5b6472">ID ${id}</text><path d="M118 134h150M118 150h96" stroke="#d8cdb4" stroke-width="7"/></svg>`)}`;
const user = (n: number) => uid(2, n);

const cats = ['Books and Academic Materials', 'Calculators', 'Electronics', 'Cameras and Photography', 'Sports Equipment', 'Lab Equipment', 'Tools', 'Kitchen Appliances', 'Household Items', 'Musical Instruments', 'Project Equipment', 'Other Items'];
const cat = (n: number) => uid(3, n);

type ItemSeed = [owner: number, category: number, areaKey: string, title: string, description: string, days: number, condition: ItemCondition, visibility: ItemVisibility, extra?: Partial<ItemRow>];
const itemSeeds: ItemSeed[] = [
  [1, 2, 'cse', 'Casio fx-991EX scientific calculator', 'Works perfectly and has a fresh battery. Check your own exam rules before you use it in a hall.', 7, 'LIKE_NEW', 'UNIVERSITY'],
  [2, 4, 'cse', 'Canon EOS 200D with 18–55 mm lens', 'A light DSLR that is easy to learn on. Comes with a battery, charger, strap and a 32 GB card.', 5, 'GOOD', 'UNIVERSITY'],
  [5, 7, 'cse', 'Bosch impact drill and bit set', 'Handles brick and concrete. The case includes masonry, wood and metal bits.', 3, 'GOOD', 'UNIVERSITY'],
  [4, 6, 'eee', 'Digital multimeter and probe set', 'Reads voltage, current, resistance and continuity. Comes with spare probes and crocodile clips.', 7, 'GOOD', 'UNIVERSITY'],
  [4, 8, 'eee', 'Stand mixer with dough hook', 'Great for club bake sales. The bowl holds 4.5 litres.', 3, 'LIKE_NEW', 'SELECTED_GROUPS'],
  [6, 10, 'ce', 'Yamaha acoustic guitar', 'Full size with a warm sound. Includes a soft bag, capo and tuner.', 14, 'GOOD', 'UNIVERSITY'],
  [7, 1, 'eng', 'Calculus: Early Transcendentals', 'Eighth edition with some pencil notes in the margins. Good for first-year courses.', 30, 'GOOD', 'UNIVERSITY'],
  [8, 4, 'msj', 'Manfrotto tripod with fluid head', 'Steady up to 5 kg. Folds small enough for the shuttle bus.', 7, 'GOOD', 'UNIVERSITY'],
  [9, 5, 'bba', 'Full cricket kit', 'Two bats, pads, gloves, stumps and a tape ball. Enough for a match on the playground.', 4, 'FAIR', 'UNIVERSITY'],
  [10, 11, 'ds', 'Arduino starter kit', 'Uno board, breadboard, sensors, servo and jumper wires, sorted into a labelled box.', 21, 'LIKE_NEW', 'UNIVERSITY'],
  [5, 7, 'cse', 'Six-step folding ladder', 'Aluminium, light to carry. Handy for stage lights and banners.', 2, 'GOOD', 'GROUP'],
  [2, 3, 'cse', 'Portable projector with HDMI', 'Good for a presentation or a film night. Needs a dark room to look its best.', 3, 'GOOD', 'UNIVERSITY'],
  [1, 1, 'cse', 'Engineering drawing set and T-square', 'Compass, dividers, set squares and a T-square in a hard case.', 14, 'GOOD', 'SELECTED_GROUPS'],
  [6, 11, 'ce', 'A1 cutting mat and metal rulers', 'For model making and studio work. One side is worn, the other is clean.', 7, 'GOOD', 'UNIVERSITY'],
  [4, 9, 'eee', 'Folding table and eight chairs', 'For a fest stall or a study group. You will need two people to carry them.', 2, 'GOOD', 'SELECTED_GROUPS'],
  [7, 1, 'eng', 'Set of twelve English novels', 'Classics in paperback. Borrow one or all of them.', 30, 'FAIR', 'UNIVERSITY'],
  [8, 3, 'msj', 'Wireless lapel microphones', 'Two transmitters and one receiver. They clip to any camera or phone.', 4, 'LIKE_NEW', 'UNIVERSITY'],
  [9, 5, 'bba', 'Badminton set with portable net', 'Four rackets, shuttlecocks and a net that stands on its own.', 5, 'GOOD', 'UNIVERSITY'],
  [10, 7, 'ds', 'Soldering station', 'Temperature control, stand, solder and a small fume fan.', 7, 'GOOD', 'UNIVERSITY'],
  [2, 5, 'cse', 'Four-person camping tent', 'Goes up in ten minutes. The rain cover was re-sealed this year.', 6, 'GOOD', 'UNIVERSITY'],
  [1, 9, 'cse', 'Adjustable desk chair', 'Comfortable for long study days. The height lever works smoothly.', 5, 'GOOD', 'GROUP', { status: 'PAUSED' }],
  [1, 3, 'cse', 'Universal travel adapter', 'Fits sockets in most countries and has two USB ports.', 7, 'GOOD', 'GROUP', { status: 'DRAFT' }],
  [5, 6, 'cse', 'Handheld oscilloscope', 'Two channels, with probes and a charger. Please keep it in its case between lab sessions.', 2, 'GOOD', 'SELECTED_GROUPS'],
  [6, 10, 'ce', 'Keyboard with 61 keys', 'Touch-sensitive keys and a folding stand. Runs on mains power.', 14, 'GOOD', 'SELECTED_GROUPS'],
];
/** Taka per day, what the item costs to buy, and the deposit, if there is one. Same order as itemSeeds. */
const prices: [perDay: number, toBuy: number, deposit?: number][] = [
  [30, 2200], [600, 65000, 5000], [250, 9500, 1000], [100, 2500], [300, 18000, 2000], [200, 16000, 1500], [15, 1200], [200, 22000, 2000], [150, 7500, 800], [80, 3500, 300], [120, 6000], [400, 28000, 3000],
  [40, 1800], [40, 1600], [350, 15000, 1500], [20, 3600], [250, 12000, 1500], [120, 4500], [100, 5200, 500], [250, 11000, 1000], [100, 8000], [30, 1500], [200, 8500, 1000], [150, 14000, 1500],
];
const item = (n: number) => uid(4, n);

export function seed(): Database {
  const areaRows = areas();
  const start = today();
  const users: UserRow[] = people.map(([fullName, email, department, academicYear, studentId, extra], i) => {
    const status = unverified[i + 1] ?? 'VERIFIED';
    const createdAt = ago(Math.max(1, 200 - i * 14 - (status === 'PENDING' ? 60 : 0)));
    return {
      id: user(i + 1), fullName, email, password: DEMO_PASSWORD, phone: null, bio: '', avatarUrl: null, role: 'MEMBER', status: 'ACTIVE', emailVerified: true, preferredAreaIds: [], moderatedAreaIds: [], createdAt,
      student: department === null ? null : {
        studentId, departmentId: area(department), academicYear, status, photoUrl: status === 'PENDING' ? samplePhoto(fullName, studentId) : null,
        submittedAt: status === 'MISSING' ? null : ago(status === 'PENDING' ? 0.3 : 190 - i * 14), verifiedAt: status === 'VERIFIED' ? ago(189 - i * 14) : null, rejectionReason: null,
      }, ...extra,
    };
  });
  if (users[0]) users[0].preferredAreaIds = [area('eee')];
  if (users[1]) users[1].moderatedAreaIds = [area('cse'), area('eee'), area('ce'), area('photo')];

  const memberships: MembershipRow[] = people.flatMap(([, , key], i) => (key ? [{ id: uid(5, i + 1), userId: user(i + 1), areaId: area(key), type: 'PRIMARY', status: 'ACTIVE', message: '', joinedAt: ago(Math.max(1, 190 - i * 14)) }] : []));
  const join = (n: number, key: string, status: MembershipRow['status'] = 'ACTIVE', message = '') =>
    memberships.push({ id: uid(5, memberships.length + 20), userId: user(n), areaId: area(key), type: 'ADDITIONAL', status, message, joinedAt: ago(20) });
  join(1, 'eee'); join(2, 'eee'); join(5, 'eee'); join(6, 'cse'); join(4, 'cse'); join(7, 'msj'); join(8, 'eng'); join(9, 'ds'); join(2, 'photo'); join(8, 'photo'); join(5, 'prog');
  join(5, 'photo', 'PENDING', 'I shoot campus events and can lend two lights.');
  join(6, 'photo', 'PENDING', 'I came to the photo walk last month and would like to join.');

  const items: ItemRow[] = itemSeeds.map(([owner, category, key, title, description, maxBorrowDays, condition, visibility, extra], i) => ({
    id: item(i + 1), ownerId: user(owner), title, description, instructions: 'Please bring it back clean and in its case, and tell me early if your plans change.', categoryId: cat(category), condition,
    status: 'AVAILABLE' as ListingStatus, areaId: area(key), visibility,
    visibleAreaIds: visibility === 'SELECTED_GROUPS' ? [area('cse'), area('eee'), area('ce')] : [],
    maxBorrowDays, pricePerDay: prices[i]?.[0] ?? 100, deposit: prices[i]?.[2] ?? 0, purchasePrice: prices[i]?.[1] ?? null, images: [], removalReason: null, createdAt: ago(2 + ((i * 7) % 40)), ...extra,
  }));

  const borrowings: BorrowingRow[] = [];
  let eventCount = 0;
  const event = (type: string, message: string, actor: number, days: number): EventRow => ({ id: uid(7, ++eventCount), type, message, actorId: user(actor), createdAt: ago(days) });
  const handover = (proposedBy: number, days: number, done: boolean): Handover => ({
    placeType: 'LIBRARY', placeLabel: 'Campus library, front desk', scheduledAt: ahead(days, 17), note: 'I will be there after class.', proposedBy: user(proposedBy),
    acceptedAt: done ? ago(1) : null, ownerConfirmedAt: done ? ago(1) : null, borrowerConfirmedAt: done ? ago(1) : null,
  });
  /** Paid shortly after approval, and released once the item was back. */
  const paid = (itemNo: number, from: number, to: number, method: PaymentMethod, released = false): Payment => ({
    method, status: released ? 'RELEASED' : 'HELD', amount: (prices[itemNo - 1]?.[0] ?? 0) * (to - from + 1), deposit: prices[itemNo - 1]?.[2] ?? 0, depositKept: 0, paidAt: ago(Math.max(0.2, 2 - from) * 0.7), settledAt: released ? ago(-to) : null,
  });
  const borrow = (itemNo: number, borrower: number, from: number, to: number, status: BorrowingStatus, message: string, extra: Partial<BorrowingRow> = {}) => {
    const row = items[itemNo - 1];
    if (!row) return;
    const owner = Number(row.ownerId.slice(-12));
    const asked = Math.max(0.2, 2 - from);
    const events = [event('REQUESTED', 'Sent a borrowing request', borrower, asked)];
    if (status !== 'PENDING') events.push(event('APPROVED', 'Approved the request', owner, asked * 0.8));
    if (extra.payment) events.push(event('PAID', 'Paid for the loan', borrower, asked * 0.7));
    if (extra.handover?.ownerConfirmedAt) events.push(event('HANDED_OVER', 'Confirmed handing over the item', owner, -from), event('RECEIVED', 'Confirmed receiving the item', borrower, -from));
    if (status === 'RETURN_REQUESTED') events.push(event('RETURN_REQUESTED', 'Asked to return the item', borrower, 0.1));
    if (status === 'RETURNED') events.push(event('RETURN_REQUESTED', 'Asked to return the item', borrower, -to), event('RETURNED', 'Confirmed the return', owner, -to));
    if (status === 'DISPUTED') events.push(event('DISPUTED', 'Raised a concern', owner, 1));
    borrowings.push({
      id: uid(6, borrowings.length + 1), itemId: row.id, borrowerId: user(borrower), ownerId: row.ownerId, startDate: addDays(start, from), returnDate: addDays(start, to), pricePerDay: row.pricePerDay, deposit: row.deposit, status, message,
      rejectionReason: null, disputeReason: null, handover: null, payment: null, events, createdAt: ago(asked), ...extra,
    });
  };
  borrow(1, 4, 2, 5, 'PENDING', 'Hi Nadia, I have a midterm this week and mine just broke.');
  borrow(1, 9, 3, 6, 'PENDING', 'I need one for a statistics test. I can collect it any afternoon.');
  borrow(2, 1, 1, 4, 'APPROVED', 'For our department photo walk. I will keep it in the bag.');
  borrow(12, 1, -3, -1, 'BORROWED', 'Film night with my lab group.', { handover: handover(2, -3, true), payment: paid(12, -3, -1, 'BKASH') });
  borrow(4, 1, -2, 3, 'BORROWED', 'For my circuits lab report.', { handover: handover(4, -2, true), payment: paid(4, -2, 3, 'NAGAD') });
  borrow(13, 6, -6, 1, 'RETURN_REQUESTED', 'A drawing submission is close and I need a T-square.', { handover: handover(6, -6, true), payment: paid(13, -6, 1, 'BKASH') });
  borrow(3, 1, -30, -28, 'RETURNED', 'Mounting our project display.', { handover: handover(5, -30, true), payment: paid(3, -30, -28, 'CARD', true) });
  borrow(1, 5, -50, -45, 'RETURNED', 'For my numerical methods final.', { handover: handover(1, -50, true), payment: paid(1, -50, -45, 'NAGAD', true) });
  borrow(8, 2, -20, -15, 'RETURNED', 'Long exposure shots for a photo contest.', { handover: handover(8, -20, true), payment: paid(8, -20, -15, 'BKASH', true) });
  borrow(6, 4, -40, -30, 'RETURNED', 'Practising for the cultural night.', { handover: handover(6, -40, true), payment: paid(6, -40, -30, 'BKASH', true) });
  borrow(9, 10, -5, -2, 'DISPUTED', 'Inter-department match.', { handover: handover(9, -5, true), payment: paid(9, -5, -2, 'CARD'), disputeReason: 'One bat came back with a cracked handle, and we don’t agree on whether it was there before.' });
  borrow(20, 6, 6, 10, 'HANDOVER_PENDING', 'Weekend trip with classmates.', { handover: handover(2, 5, false), payment: paid(20, 6, 10, 'NAGAD') });

  const areaOf = (key: string) => area(key);
  return {
    users, areas: areaRows, memberships, items, borrowings, withdrawals: [],
    neighbors: ([['cse', 'eee'], ['eee', 'ce'], ['cse', 'ds'], ['eng', 'msj'], ['bba', 'eco'], ['pharm', 'bge'], ['ce', 'eds'], ['photo', 'msj'], ['prog', 'cse']] as const).map(([a, b]) => [areaOf(a), areaOf(b)]),
    categories: cats.map((name, i) => ({ id: cat(i + 1), name, slug: name.toLowerCase().replace(/\W+/g, '-'), active: true })),
    blackouts: [{ id: uid(8, 1), itemId: item(2), startDate: addDays(start, 12), endDate: addDays(start, 15) }],
    conditionReports: [
      { id: uid(9, 1), borrowingId: uid(6, 5), stage: 'HANDOVER', condition: 'GOOD', description: 'Reads correctly on every range.', existingDamage: 'Small scratch on the screen.', images: [], authorId: user(4), createdAt: ago(2) },
      { id: uid(9, 2), borrowingId: uid(6, 6), stage: 'HANDOVER', condition: 'GOOD', description: 'Everything is in the case.', existingDamage: 'None.', images: [], authorId: user(1), createdAt: ago(6) },
      { id: uid(9, 3), borrowingId: uid(6, 6), stage: 'RETURN', condition: 'GOOD', description: 'Same as when I collected it.', existingDamage: '', images: [], authorId: user(6), createdAt: ago(0, 3) },
    ],
    reviews: [
      { id: uid(10, 1), borrowingId: uid(6, 8), authorId: user(5), subjectId: user(1), reliability: 5, communication: 5, itemCondition: 5, overall: 5, comment: 'Quick replies and a spotless calculator.', createdAt: ago(44) },
      { id: uid(10, 2), borrowingId: uid(6, 8), authorId: user(1), subjectId: user(5), reliability: 5, communication: 4, itemCondition: 5, overall: 5, comment: 'Returned a day early.', createdAt: ago(44) },
      { id: uid(10, 3), borrowingId: uid(6, 9), authorId: user(2), subjectId: user(8), reliability: 5, communication: 5, itemCondition: 4, overall: 5, comment: 'Showed me how the fluid head works before I left.', createdAt: ago(14) },
      { id: uid(10, 4), borrowingId: uid(6, 9), authorId: user(8), subjectId: user(2), reliability: 4, communication: 5, itemCondition: 5, overall: 5, comment: 'Careful with the gear and easy to meet.', createdAt: ago(14) },
      { id: uid(10, 5), borrowingId: uid(6, 10), authorId: user(4), subjectId: user(6), reliability: 4, communication: 4, itemCondition: 5, overall: 4, comment: 'Lovely guitar. We met at the campus gate and it took five minutes.', createdAt: ago(29) },
    ],
    notifications: [
      { id: uid(11, 1), userId: user(1), type: 'REQUEST_RECEIVED', title: 'Tahmina Akter wants to borrow your calculator', body: 'Reply to the request so they can plan.', link: `/borrowings/${uid(6, 1)}`, read: false, createdAt: ago(0, 5) },
      { id: uid(11, 2), userId: user(1), type: 'REQUEST_APPROVED', title: 'Farhan Kabir approved your request', body: 'Pay for the Canon EOS 200D to keep your dates.', link: `/borrowings/${uid(6, 3)}`, read: false, createdAt: ago(0, 9) },
      { id: uid(11, 3), userId: user(1), type: 'OVERDUE', title: 'The projector was due yesterday', body: 'Return it, or tell Farhan what is happening.', link: `/borrowings/${uid(6, 4)}`, read: false, createdAt: ago(0, 12) },
      { id: uid(11, 4), userId: user(1), type: 'RETURN_REQUESTED', title: 'Sadia Islam is returning your drawing set', body: 'Confirm once you have it back.', link: `/borrowings/${uid(6, 6)}`, read: false, createdAt: ago(0, 3) },
      { id: uid(11, 5), userId: user(1), type: 'REVIEW_RECEIVED', title: 'Imran Hossain reviewed you', body: 'You received 5 out of 5.', link: `/users/${user(1)}`, read: true, createdAt: ago(44) },
      { id: uid(11, 6), userId: user(2), type: 'MODERATION', title: 'A new report needs review', body: 'An EEE listing was reported.', link: '/moderation', read: false, createdAt: ago(1) },
    ],
    reports: [
      { id: uid(12, 1), reporterId: user(1), targetType: 'ITEM', targetId: item(15), category: 'MISLEADING_DESCRIPTION', description: 'The listing says eight chairs, but the owner told me two are broken.', status: 'PENDING', areaId: area('eee'), history: [], createdAt: ago(1) },
      { id: uid(12, 2), reporterId: user(4), targetType: 'USER', targetId: user(6), category: 'HARASSMENT', description: 'Kept sending requests after I declined.', status: 'UNDER_REVIEW', areaId: area('ce'), history: [{ id: uid(13, 1), status: 'UNDER_REVIEW', note: 'Looking at the request history.', actorId: user(2), createdAt: ago(1) }], createdAt: ago(3) },
      { id: uid(12, 3), reporterId: user(7), targetType: 'USER', targetId: user(10), category: 'FAKE_ACCOUNT', description: 'The student ID is not verified and the profile looks copied.', status: 'ESCALATED', areaId: area('ds'), history: [{ id: uid(13, 2), status: 'ESCALATED', note: 'Needs an administrator to check the account.', actorId: user(3), createdAt: ago(2) }], createdAt: ago(5) },
    ],
    blocks: [],
    saved: [{ userId: user(1), itemId: item(6), createdAt: ago(4) }, { userId: user(1), itemId: item(8), createdAt: ago(9) }],
    auditLogs: [
      { id: uid(14, 3), action: 'REPORT_UNDER_REVIEW', detail: 'Sadia Islam: Looking at the request history.', actorId: user(2), createdAt: ago(1) },
      { id: uid(14, 2), action: 'STUDENT_ID_VERIFIED', detail: 'Jannat Ferdous', actorId: user(3), createdAt: ago(9) },
      { id: uid(14, 1), action: 'AREA_CREATED', detail: 'Debate Club', actorId: user(3), createdAt: ago(12) },
    ],
    messages: [
      { id: uid(15, 1), borrowingId: uid(6, 4), authorId: user(2), text: 'Hi Nadia, the projector was due yesterday. Can you bring it to the library today?', createdAt: ago(0, 11) },
      { id: uid(15, 2), borrowingId: uid(6, 11), authorId: user(9), text: 'The handle is cracked near the grip. It wasn’t like that when I gave it to you.', createdAt: ago(1, 3) },
      { id: uid(15, 3), borrowingId: uid(6, 11), authorId: user(10), text: 'I saw a thin line on it before the match and thought it was the old tape.', createdAt: ago(1, 2) },
    ],
    adminRequests: [{ id: uid(16, 1), fullName: 'Mahin Sarker', email: 'mahin@example.test', password: DEMO_PASSWORD, position: 'Student affairs volunteer', reason: 'I would like to help check student IDs before each trimester starts.', emailVerified: true, status: 'PENDING', createdAt: ago(0, 7) }],
    sessions: [], emails: [],
  };
}
