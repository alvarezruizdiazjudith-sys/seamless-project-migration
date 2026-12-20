import { useEffect, useState } from "react";
import { todayISO } from "./dates";
export function useToday() {
  const [today, set] = useState(todayISO);
  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      set(todayISO());
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      timer = window.setTimeout(refresh, Math.min(60000, midnight.getTime() - Date.now() + 100));
    }
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return today;
}
