import CalendarApp from './CalendarApp';
import { sharedCalendars } from './shared';

export default function CalendarPage() {
  return <CalendarApp shared={sharedCalendars()} />;
}
