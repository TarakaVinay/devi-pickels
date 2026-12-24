export const getSessionId = (): string => {
  let id = localStorage.getItem('sessionId');
  if (!id) {
    id = Math.random().toString(36).substring(2, 15);
    localStorage.setItem('sessionId', id);
  }
  return id;
};
