import React from 'react';
import { EventItem } from './types';

type Props = {
  event: EventItem;
  year: string;
};

const TimelineSlide: React.FC<Props> = ({ event, year }) => (
  <div className="slide-card">
    <h3>{year}</h3>
    <p className="desc">{event.description}</p>
  </div>
);

export default TimelineSlide;
