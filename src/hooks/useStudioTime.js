// İstanbul saatini 17.05 biçiminde verir ve yarım dakikada bir yeniler.
import { useEffect, useState } from 'react';
import { studioTime } from '../api.js';

export default function useStudioTime() {
  const [time, setTime] = useState(studioTime);
  useEffect(() => {
    const timer = setInterval(() => setTime(studioTime()), 30000);
    return () => clearInterval(timer);
  }, []);
  return time;
}
