import { addDays, today } from '@/shared/lib/dates';
import type { AreaType, BorrowingStatus, Handover, ItemCondition, ItemVisibility, ListingStatus, Payment, PaymentMethod } from '@/shared/types/domain';
import type { AreaRow, BorrowingRow, Database, EventRow, ItemRow, MembershipRow, UserRow } from './db';

/** Password of every fictional account below. These accounts exist only in the simulated backend. */
export const DEMO_PASSWORD = 'Sharing-2026';
export const demoAccounts = [
  { label: 'Member', email: 'nadia@example.test' },
  { label: 'Moderator', email: 'farhan@example.test' },
  { label: 'Administrator', email: 'admin@example.test' },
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
  const rules = ['Meet at a public place for every handover.', 'Return things on time and in the condition you received them.', 'Describe wear and damage honestly in your listing.'];
  add('bd', 'Bangladesh', 'COUNTRY', null, 'Sample country for development.');
  add('dhaka-div', 'Dhaka Division', 'DIVISION', 'bd', 'Central division.');
  add('ctg-div', 'Chattogram Division', 'DIVISION', 'bd', 'South-eastern division.');
  add('dhaka', 'Dhaka', 'CITY', 'dhaka-div', 'Capital city.', { centroid: { latitude: 23.81, longitude: 90.41 } });
  add('ctg', 'Chattogram', 'CITY', 'ctg-div', 'Port city.', { centroid: { latitude: 22.36, longitude: 91.78 } });
  add('uttara', 'Uttara', 'RESIDENTIAL_AREA', 'dhaka', 'Planned residential area in the north of the city, home to many families and students.', { rules, centroid: { latitude: 23.87, longitude: 90.4 } });
  add('dhanmondi', 'Dhanmondi', 'RESIDENTIAL_AREA', 'dhaka', 'Lakeside residential area with universities and libraries close by.', { rules, centroid: { latitude: 23.75, longitude: 90.37 } });
  add('mirpur', 'Mirpur', 'RESIDENTIAL_AREA', 'dhaka', 'Large residential area in the north-west, linked by metro rail.', { rules, centroid: { latitude: 23.81, longitude: 90.36 } });
  add('s7', 'Sector 7', 'NEIGHBORHOOD', 'uttara', 'Families, students and weekend gardeners around the park and the lake road.', { rules });
  add('s10', 'Sector 10', 'NEIGHBORHOOD', 'uttara', 'Quiet residential blocks close to the market and the school road.', { rules });
  add('s12', 'Sector 12', 'NEIGHBORHOOD', 'uttara', 'Apartment community. New members are approved by a moderator.', { rules: [...rules, 'This community is for residents of the sector.'], joinPolicy: 'APPROVAL_REQUIRED' });
  add('r5', 'Road 5 Area', 'NEIGHBORHOOD', 'dhanmondi', 'Book lovers and students near the lake.', { rules });
  add('r8', 'Road 8 Area', 'NEIGHBORHOOD', 'dhanmondi', 'Cafés, studios and a lively arts crowd.', { rules });
  add('m10', 'Mirpur 10', 'NEIGHBORHOOD', 'mirpur', 'Around the metro station and the stadium.', { rules });
  add('m11', 'Mirpur 11', 'NEIGHBORHOOD', 'mirpur', 'Workshops, makers and family homes.', { rules, joinPolicy: 'APPROVAL_REQUIRED' });
  add('nasirabad', 'Nasirabad', 'RESIDENTIAL_AREA', 'ctg', 'Hillside residential area.', { rules });
  return rows;
}
const area = (key: string) => areaIds[key] ?? '';

const people: [string, string, string, Partial<UserRow>?][] = [
  ['Nadia Rahman', 'nadia@example.test', 's7', { bio: 'Engineering student. I lend my calculator and borrow almost everything else.' }],
  ['Farhan Kabir', 'farhan@example.test', 's7', { bio: 'Moderator for Uttara. Weekend photographer.', role: 'MODERATOR' }],
  ['Platform Admin', 'admin@example.test', 's10', { bio: 'Looks after the platform.', role: 'ADMIN' }],
  ['Tahmina Akter', 'tahmina@example.test', 's10', { bio: 'I bake on Fridays and garden on Saturdays.' }],
  ['Imran Hossain', 'imran@example.test', 's7', { bio: 'Carpenter by hobby. Ask me about drills.' }],
  ['Sadia Islam', 'sadia@example.test', 's12', { bio: 'Architecture student and guitar beginner.' }],
  ['Rafiq Chowdhury', 'rafiq@example.test', 'r5', { bio: 'Retired teacher with too many books.' }],
  ['Maliha Noor', 'maliha@example.test', 'r8', { bio: 'Filmmaker. My gear likes to travel.' }],
  ['Tanvir Ahmed', 'tanvir@example.test', 'm10', { bio: 'Cricket every weekend.' }],
  ['Jannat Ferdous', 'jannat@example.test', 'm11', { bio: 'Maker, tinkerer, robotics mentor.', emailVerified: false }],
];
const user = (n: number) => uid(2, n);

const cats = ['Books and Academic Materials', 'Calculators', 'Electronics', 'Cameras and Photography', 'Sports Equipment', 'Gardening Equipment', 'Tools', 'Kitchen Appliances', 'Household Items', 'Musical Instruments', 'Project Equipment', 'Other Items'];
const cat = (n: number) => uid(3, n);

type ItemSeed = [owner: number, category: number, areaKey: string, title: string, description: string, days: number, condition: ItemCondition, visibility: ItemVisibility, extra?: Partial<ItemRow>];
const itemSeeds: ItemSeed[] = [
  [1, 2, 's7', 'Casio fx-991EX scientific calculator', 'Works perfectly and has a fresh battery. Allowed in most university exams, but check your own exam rules first.', 7, 'LIKE_NEW', 'CITY'],
  [2, 4, 's7', 'Canon EOS 200D with 18–55 mm lens', 'A light DSLR that is easy to learn on. Comes with a battery, charger, strap and a 32 GB card.', 5, 'GOOD', 'CITY'],
  [5, 7, 's7', 'Bosch impact drill and bit set', 'Handles brick and concrete. The case includes masonry, wood and metal bits.', 3, 'GOOD', 'CITY'],
  [4, 6, 's10', 'Garden fork, spade and pruning shears', 'Three hand tools for a balcony or a small garden. The shears were sharpened last month.', 7, 'GOOD', 'CITY'],
  [4, 8, 's10', 'Stand mixer with dough hook', 'Great for bread and cakes. The bowl holds 4.5 litres.', 3, 'LIKE_NEW', 'NEARBY_AREAS'],
  [6, 10, 's12', 'Yamaha acoustic guitar', 'Full size with a warm sound. Includes a soft bag, capo and tuner.', 14, 'GOOD', 'CITY'],
  [7, 1, 'r5', 'Calculus: Early Transcendentals', 'Eighth edition with some pencil notes in the margins. Good for first-year courses.', 30, 'GOOD', 'CITY'],
  [8, 4, 'r8', 'Manfrotto tripod with fluid head', 'Steady up to 5 kg. Folds small enough for a rickshaw ride.', 7, 'GOOD', 'CITY'],
  [9, 5, 'm10', 'Full cricket kit', 'Two bats, pads, gloves, stumps and a tape ball. Enough for a street match.', 4, 'FAIR', 'CITY'],
  [10, 11, 'm11', 'Arduino starter kit', 'Uno board, breadboard, sensors, servo and jumper wires, sorted into a labelled box.', 21, 'LIKE_NEW', 'CITY'],
  [5, 7, 's7', 'Six-step folding ladder', 'Aluminium, light to carry, with rubber feet that grip tiles.', 2, 'GOOD', 'NEIGHBORHOOD'],
  [2, 3, 's7', 'Portable projector with HDMI', 'Good for a film night or a presentation. Needs a dark room to look its best.', 3, 'GOOD', 'CITY'],
  [1, 1, 's7', 'Engineering drawing set and T-square', 'Compass, dividers, set squares and a T-square in a hard case.', 14, 'GOOD', 'NEARBY_AREAS'],
  [6, 11, 's12', 'A1 cutting mat and metal rulers', 'For model making and studio work. One side is worn, the other is clean.', 7, 'GOOD', 'CITY'],
  [4, 9, 's10', 'Folding table and eight chairs', 'For a birthday or a study group. You will need two people to carry them.', 2, 'GOOD', 'NEARBY_AREAS'],
  [7, 1, 'r5', 'Set of twelve English novels', 'Classics in paperback. Borrow one or all of them.', 30, 'FAIR', 'CITY'],
  [8, 3, 'r8', 'Wireless lapel microphones', 'Two transmitters and one receiver. They clip to any camera or phone.', 4, 'LIKE_NEW', 'CITY'],
  [9, 5, 'm10', 'Badminton set with portable net', 'Four rackets, shuttlecocks and a net that stands on its own.', 5, 'GOOD', 'CITY'],
  [10, 7, 'm11', 'Soldering station', 'Temperature control, stand, solder and a small fume fan.', 7, 'GOOD', 'CITY'],
  [2, 5, 's7', 'Four-person camping tent', 'Goes up in ten minutes. The rain cover was re-sealed this year.', 6, 'GOOD', 'CITY'],
  [1, 9, 's7', 'Adjustable desk chair', 'Comfortable for long study days. The height lever works smoothly.', 5, 'GOOD', 'NEIGHBORHOOD', { status: 'PAUSED' }],
  [1, 3, 's7', 'Universal travel adapter', 'Fits sockets in most countries and has two USB ports.', 7, 'GOOD', 'NEIGHBORHOOD', { status: 'DRAFT' }],
  [5, 6, 's7', 'Electric hedge trimmer', 'With a 15-metre extension lead. Please wear the goggles in the box.', 2, 'GOOD', 'NEARBY_AREAS'],
  [6, 10, 's12', 'Keyboard with 61 keys', 'Touch-sensitive keys and a folding stand. Runs on mains power.', 14, 'GOOD', 'SELECTED_COMMUNITIES'],
];
/** Taka per day, and what the item costs to buy. Same order as itemSeeds. */
const prices: [perDay: number, toBuy: number][] = [
  [30, 2200], [600, 65000], [250, 9500], [100, 2500], [300, 18000], [200, 16000], [15, 1200], [200, 22000], [150, 7500], [80, 3500], [120, 6000], [400, 28000],
  [40, 1800], [40, 1600], [350, 15000], [20, 3600], [250, 12000], [120, 4500], [100, 5200], [250, 11000], [100, 8000], [30, 1500], [200, 8500], [150, 14000],
];
const item = (n: number) => uid(4, n);

export function seed(): Database {
  const areaRows = areas();
  const start = today();
  const users: UserRow[] = people.map(([fullName, email, , extra], i) => ({
    id: user(i + 1), fullName, email, password: DEMO_PASSWORD, phone: null, bio: '', avatarUrl: null, role: 'MEMBER', status: 'ACTIVE', emailVerified: true,
    preferredAreaIds: [], moderatedAreaIds: [], createdAt: ago(200 - i * 14), ...extra,
  }));
  if (users[0]) users[0].preferredAreaIds = [area('s10')];
  if (users[1]) users[1].moderatedAreaIds = [area('uttara'), area('s7'), area('s10'), area('s12')];

  const memberships: MembershipRow[] = people.map(([, , key], i) => ({ id: uid(5, i + 1), userId: user(i + 1), areaId: area(key), type: 'PRIMARY', status: 'ACTIVE', message: '', joinedAt: ago(190 - i * 14) }));
  const join = (n: number, key: string, status: MembershipRow['status'] = 'ACTIVE', message = '') =>
    memberships.push({ id: uid(5, memberships.length + 1), userId: user(n), areaId: area(key), type: 'ADDITIONAL', status, message, joinedAt: ago(20) });
  join(1, 's10'); join(2, 's10'); join(5, 's10'); join(6, 's7'); join(4, 's7'); join(7, 'r8'); join(8, 'r5'); join(9, 'm11');
  join(5, 's12', 'PENDING', 'I am moving to the sector next month.');
  join(8, 's12', 'PENDING', 'My studio is on the main road here.');

  const items: ItemRow[] = itemSeeds.map(([owner, category, key, title, description, maxBorrowDays, condition, visibility, extra], i) => ({
    id: item(i + 1), ownerId: user(owner), title, description, instructions: 'Please bring it back clean and in its case, and tell me early if your plans change.', categoryId: cat(category), condition,
    status: 'AVAILABLE' as ListingStatus, areaId: area(key), visibility,
    visibleAreaIds: visibility === 'NEARBY_AREAS' ? [area('s7'), area('s10'), area('s12')] : visibility === 'SELECTED_COMMUNITIES' ? [area('s12')] : [],
    maxBorrowDays, pricePerDay: prices[i]?.[0] ?? 100, purchasePrice: prices[i]?.[1] ?? null, images: [], createdAt: ago(2 + ((i * 7) % 40)), ...extra,
  }));

  const borrowings: BorrowingRow[] = [];
  let eventCount = 0;
  const event = (type: string, message: string, actor: number, days: number): EventRow => ({ id: uid(7, ++eventCount), type, message, actorId: user(actor), createdAt: ago(days) });
  const handover = (proposedBy: number, days: number, done: boolean): Handover => ({
    placeType: 'LIBRARY', placeLabel: 'Community library, front desk', scheduledAt: ahead(days, 17), note: 'I will be there after work.', proposedBy: user(proposedBy),
    acceptedAt: done ? ago(1) : null, ownerConfirmedAt: done ? ago(1) : null, borrowerConfirmedAt: done ? ago(1) : null,
  });
  /** Paid shortly after approval, and released once the item was back. */
  const paid = (itemNo: number, from: number, to: number, method: PaymentMethod, released = false): Payment => ({
    method, status: released ? 'RELEASED' : 'HELD', amount: (prices[itemNo - 1]?.[0] ?? 0) * (to - from + 1), paidAt: ago(Math.max(0.2, 2 - from) * 0.7), settledAt: released ? ago(-to) : null,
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
      id: uid(6, borrowings.length + 1), itemId: row.id, borrowerId: user(borrower), ownerId: row.ownerId, startDate: addDays(start, from), returnDate: addDays(start, to), pricePerDay: row.pricePerDay, status, message,
      rejectionReason: null, disputeReason: null, handover: null, payment: null, events, createdAt: ago(asked), ...extra,
    });
  };
  borrow(1, 4, 2, 5, 'PENDING', 'Hi Nadia, my sister has an exam this week and hers just broke.');
  borrow(1, 9, 3, 6, 'PENDING', 'I need one for a statistics test. I can collect it any evening.');
  borrow(2, 1, 1, 4, 'APPROVED', 'For our department photo walk. I will keep it in the bag.');
  borrow(12, 1, -3, -1, 'BORROWED', 'Film night with my cousins.', { handover: handover(2, -3, true), payment: paid(12, -3, -1, 'BKASH') });
  borrow(4, 1, -2, 3, 'BORROWED', 'Repotting the balcony plants.', { handover: handover(4, -2, true), payment: paid(4, -2, 3, 'NAGAD') });
  borrow(13, 6, -6, 1, 'RETURN_REQUESTED', 'Studio submission is close and I need a T-square.', { handover: handover(6, -6, true), payment: paid(13, -6, 1, 'BKASH') });
  borrow(3, 1, -30, -28, 'RETURNED', 'Putting up two shelves.', { handover: handover(5, -30, true), payment: paid(3, -30, -28, 'CARD', true) });
  borrow(1, 5, -50, -45, 'RETURNED', 'For a night course.', { handover: handover(1, -50, true), payment: paid(1, -50, -45, 'NAGAD', true) });
  borrow(8, 2, -20, -15, 'RETURNED', 'Long exposure shots by the river.', { handover: handover(8, -20, true), payment: paid(8, -20, -15, 'BKASH', true) });
  borrow(6, 4, -40, -30, 'RETURNED', 'Learning a song for a wedding.', { handover: handover(6, -40, true), payment: paid(6, -40, -30, 'BKASH', true) });
  borrow(9, 10, -5, -2, 'DISPUTED', 'Office match.', { handover: handover(9, -5, true), payment: paid(9, -5, -2, 'CARD'), disputeReason: 'One bat came back with a cracked handle, and we don’t agree on whether it was there before.' });
  borrow(20, 6, 6, 10, 'HANDOVER_PENDING', 'Weekend trip with classmates.', { handover: handover(2, 5, false), payment: paid(20, 6, 10, 'NAGAD') });

  const areaOf = (key: string) => area(key);
  return {
    users, areas: areaRows, memberships, items, borrowings, withdrawals: [],
    neighbors: ([['s7', 's10'], ['s10', 's12'], ['s7', 's12'], ['r5', 'r8'], ['m10', 'm11'], ['uttara', 'mirpur'], ['dhanmondi', 'mirpur']] as const).map(([a, b]) => [areaOf(a), areaOf(b)]),
    categories: cats.map((name, i) => ({ id: cat(i + 1), name, slug: name.toLowerCase().replace(/\W+/g, '-'), active: true })),
    blackouts: [{ id: uid(8, 1), itemId: item(2), startDate: addDays(start, 12), endDate: addDays(start, 15) }],
    conditionReports: [
      { id: uid(9, 1), borrowingId: uid(6, 5), stage: 'HANDOVER', condition: 'GOOD', description: 'All three tools are clean and working.', existingDamage: 'Small paint chip on the spade handle.', images: [], authorId: user(4), createdAt: ago(2) },
      { id: uid(9, 2), borrowingId: uid(6, 6), stage: 'HANDOVER', condition: 'GOOD', description: 'Everything is in the case.', existingDamage: 'None.', images: [], authorId: user(1), createdAt: ago(6) },
      { id: uid(9, 3), borrowingId: uid(6, 6), stage: 'RETURN', condition: 'GOOD', description: 'Same as when I collected it.', existingDamage: '', images: [], authorId: user(6), createdAt: ago(0, 3) },
    ],
    reviews: [
      { id: uid(10, 1), borrowingId: uid(6, 8), authorId: user(5), subjectId: user(1), reliability: 5, communication: 5, itemCondition: 5, overall: 5, comment: 'Quick replies and a spotless calculator.', createdAt: ago(44) },
      { id: uid(10, 2), borrowingId: uid(6, 8), authorId: user(1), subjectId: user(5), reliability: 5, communication: 4, itemCondition: 5, overall: 5, comment: 'Returned a day early.', createdAt: ago(44) },
      { id: uid(10, 3), borrowingId: uid(6, 9), authorId: user(2), subjectId: user(8), reliability: 5, communication: 5, itemCondition: 4, overall: 5, comment: 'Showed me how the fluid head works before I left.', createdAt: ago(14) },
      { id: uid(10, 4), borrowingId: uid(6, 9), authorId: user(8), subjectId: user(2), reliability: 4, communication: 5, itemCondition: 5, overall: 5, comment: 'Careful with the gear and easy to meet.', createdAt: ago(14) },
      { id: uid(10, 5), borrowingId: uid(6, 10), authorId: user(4), subjectId: user(6), reliability: 4, communication: 4, itemCondition: 5, overall: 4, comment: 'Lovely guitar. We met at the gate and it took five minutes.', createdAt: ago(29) },
    ],
    notifications: [
      { id: uid(11, 1), userId: user(1), type: 'REQUEST_RECEIVED', title: 'Tahmina Akter wants to borrow your calculator', body: 'Reply to the request so they can plan.', link: `/borrowings/${uid(6, 1)}`, read: false, createdAt: ago(0, 5) },
      { id: uid(11, 2), userId: user(1), type: 'REQUEST_APPROVED', title: 'Farhan Kabir approved your request', body: 'Pay for the Canon EOS 200D to keep your dates.', link: `/borrowings/${uid(6, 3)}`, read: false, createdAt: ago(0, 9) },
      { id: uid(11, 3), userId: user(1), type: 'OVERDUE', title: 'The projector was due yesterday', body: 'Return it, or tell Farhan what is happening.', link: `/borrowings/${uid(6, 4)}`, read: false, createdAt: ago(0, 12) },
      { id: uid(11, 4), userId: user(1), type: 'RETURN_REQUESTED', title: 'Sadia Islam is returning your drawing set', body: 'Confirm once you have it back.', link: `/borrowings/${uid(6, 6)}`, read: false, createdAt: ago(0, 3) },
      { id: uid(11, 5), userId: user(1), type: 'REVIEW_RECEIVED', title: 'Imran Hossain reviewed you', body: 'You received 5 out of 5.', link: `/users/${user(1)}`, read: true, createdAt: ago(44) },
      { id: uid(11, 6), userId: user(2), type: 'MODERATION', title: 'A new report needs review', body: 'A listing in Sector 10 was reported.', link: '/moderation', read: false, createdAt: ago(1) },
    ],
    reports: [
      { id: uid(12, 1), reporterId: user(1), targetType: 'ITEM', targetId: item(15), category: 'MISLEADING_DESCRIPTION', description: 'The listing says eight chairs, but the owner told me two are broken.', status: 'PENDING', areaId: area('s10'), history: [], createdAt: ago(1) },
      { id: uid(12, 2), reporterId: user(4), targetType: 'USER', targetId: user(6), category: 'HARASSMENT', description: 'Kept sending requests after I declined.', status: 'UNDER_REVIEW', areaId: area('s12'), history: [{ id: uid(13, 1), status: 'UNDER_REVIEW', note: 'Looking at the request history.', actorId: user(2), createdAt: ago(1) }], createdAt: ago(3) },
      { id: uid(12, 3), reporterId: user(7), targetType: 'USER', targetId: user(10), category: 'FAKE_ACCOUNT', description: 'The email address is not verified and the profile looks copied.', status: 'ESCALATED', areaId: area('m11'), history: [{ id: uid(13, 2), status: 'ESCALATED', note: 'Needs an administrator to check the account.', actorId: user(3), createdAt: ago(2) }], createdAt: ago(5) },
    ],
    blocks: [],
    saved: [{ userId: user(1), itemId: item(6), createdAt: ago(4) }, { userId: user(1), itemId: item(8), createdAt: ago(9) }],
    auditLogs: [{ id: uid(14, 1), action: 'AREA_CREATED', detail: 'Created Nasirabad', actorId: user(3), createdAt: ago(12) }],
    sessions: [], emails: [],
  };
}
