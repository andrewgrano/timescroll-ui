import type { TimelineEvent } from '../src';

export type ExampleEvent = TimelineEvent & { description: string };

/** Sample events for the Timeline stories. */
export const americanEvents: ExampleEvent[] = [
  {
    id: 'tea-party',
    title: 'Boston Tea Party',
    date: { year: 1773, month: 12, day: 16 },
    description:
      'Colonists board three ships and throw 342 chests of tea into the harbor.',
  },
  {
    id: 'yorktown',
    title: 'Surrender at Yorktown',
    date: { year: 1781, month: 10, day: 19 },
    description: 'Cornwallis surrenders, ending the last major battle of the Revolution.',
  },
  {
    id: 'new-orleans',
    title: 'Battle of New Orleans',
    date: { year: 1815, month: 1, day: 8 },
    description:
      'Andrew Jackson’s troops hold the city, two weeks after a peace treaty was signed.',
  },
  {
    id: 'mexican-war',
    title: 'Mexican War',
    date: { year: 1846, month: 5, day: 13 },
    description: 'Congress declares war on Mexico after fighting along the Rio Grande.',
  },
  {
    id: 'fort-laramie',
    title: 'Fort Laramie Treaty',
    date: { year: 1851, month: 9, day: 17 },
    description:
      'The United States and Plains nations agree on territories and safe passage.',
  },
  {
    id: 'dred-scott',
    title: 'Dred Scott Decision',
    date: { year: 1857, month: 3, day: 6 },
    description: 'The Supreme Court rules that Black Americans cannot be citizens.',
  },
  {
    id: 'fort-sumter',
    title: 'Fort Sumter',
    date: { year: 1861, month: 4, day: 12 },
    description: 'Confederate guns open fire on the fort, and the Civil War begins.',
  },
  {
    id: 'richmond',
    title: 'The Fall of Richmond',
    date: { year: 1865, month: 4, day: 3 },
    description:
      'Confederate forces evacuate Richmond after Union troops break the Petersburg lines. Lee surrenders at Appomattox six days later.',
  },
  {
    id: 'washington',
    title: 'Treaty of Washington',
    date: { year: 1871, month: 5, day: 8 },
    description:
      'The United States and Britain settle their disputes from the Civil War.',
  },
  {
    id: 'manila-bay',
    title: 'Battle of Manila Bay',
    date: { year: 1898, month: 5, day: 1 },
    description: 'Commodore Dewey’s ships destroy the Spanish fleet in one morning.',
  },
  {
    id: 'world-war-one',
    title: 'Entry into World War I',
    date: { year: 1917, month: 4, day: 6 },
    description: 'Congress declares war on Germany.',
  },
  {
    id: 'vj-day',
    title: 'Japan Surrenders',
    date: { year: 1945, month: 9, day: 2 },
    description: 'The surrender is signed aboard the USS Missouri, ending World War II.',
  },
];

/** Events from 1776, for a timeline that covers one year. */
export const events1776: TimelineEvent[] = [
  {
    id: 'common-sense',
    title: 'Common Sense published',
    date: { year: 1776, month: 1, day: 10 },
  },
  {
    id: 'boston',
    title: 'British leave Boston',
    date: { year: 1776, month: 3, day: 17 },
  },
  {
    id: 'sullivans-island',
    title: 'Battle of Sullivan’s Island',
    date: { year: 1776, month: 6, day: 28 },
  },
  {
    id: 'lee-resolution',
    title: 'Congress votes for independence',
    date: { year: 1776, month: 7, day: 2 },
  },
  {
    id: 'declaration',
    title: 'Declaration of Independence',
    date: { year: 1776, month: 7, day: 4 },
  },
  {
    id: 'long-island',
    title: 'Battle of Long Island',
    date: { year: 1776, month: 8, day: 27 },
  },
  {
    id: 'new-york',
    title: 'British take New York',
    date: { year: 1776, month: 9, day: 15 },
  },
  { id: 'trenton', title: 'Battle of Trenton', date: { year: 1776, month: 12, day: 26 } },
];

export const romanEvents: TimelineEvent[] = [
  {
    id: 'founding',
    title: 'Founding of Rome',
    date: { year: -753 },
    dateLabel: 'c. 753 BC',
  },
  { id: 'republic', title: 'The Republic Begins', date: { year: -509 } },
  { id: 'punic-war', title: 'First Punic War', date: { year: -264 } },
  { id: 'hannibal', title: 'Hannibal Crosses the Alps', date: { year: -218 } },
  { id: 'carthage', title: 'Fall of Carthage', date: { year: -146 } },
  {
    id: 'caesar',
    title: 'Assassination of Caesar',
    date: { year: -44, month: 3, day: 15 },
  },
  { id: 'augustus', title: 'Augustus Becomes Emperor', date: { year: -27 } },
  { id: 'vesuvius', title: 'Eruption of Vesuvius', date: { year: 79 } },
  { id: 'trajan', title: 'The Empire at Its Largest', date: { year: 117 } },
  { id: 'milan', title: 'Edict of Milan', date: { year: 313 } },
  { id: 'fall', title: 'Fall of the Western Empire', date: { year: 476 } },
];
