import React from 'react';
import { UpcomingExperiencesSection } from '../components/sections/UpcomingExperiencesSection';

export const EventsPage: React.FC = () => {
  return (
    <main style={{ minHeight: '100vh', background: '#F4EFE6', paddingTop: '5rem' }}>
      <UpcomingExperiencesSection />
    </main>
  );
};

export default EventsPage;
