export type EventItem = {
  title: string;
  description: string;
};

export type TimeSegment = {
  yearStart: string;
  yearEnd?: string;
  name: string;
  events: EventItem[];
};
