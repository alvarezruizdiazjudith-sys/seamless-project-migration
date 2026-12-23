export interface Device {
  seal(text: string): string | null;
  open(text: string): string | null;
  lockEnabled(): boolean;
  toggleLock(): void;
  backup(data: string): void;
  save(data: string): void;
  reminders(config: string, request: boolean): void;
  permitted(): boolean;
  calendar?(dates: string): void;
  saveFile?(name: string, mime: string, data: string): void;
}
export function device() {
  return typeof window === "undefined"
    ? undefined
    : (window as Window & { Athene?: Device }).Athene;
}
