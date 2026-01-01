export const DEBUG_EVENTS_STORAGE_KEY = 'kerberos_show_debug_events';

export const isDebugEvent = (event) => {
  if (!event || !event.key) {
    return false;
  }
  const key = event.key.toLowerCase();
  return key.includes('_generic_') || key.endsWith('.json');
};

export const loadShowDebugEvents = () => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return true;
  }
  const stored = window.localStorage.getItem(DEBUG_EVENTS_STORAGE_KEY);
  if (stored === null) {
    return true;
  }
  return stored === 'true';
};

export const saveShowDebugEvents = (value) => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  window.localStorage.setItem(
    DEBUG_EVENTS_STORAGE_KEY,
    value ? 'true' : 'false'
  );
};
