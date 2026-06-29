export function setStore(user, key) {
  localStorage.setItem(key, JSON.stringify(user));
  return true;
}

export function getStore(key) {
  return JSON.parse(localStorage.getItem(key));
}

export function clearStore(key) {
  localStorage.removeItem(key);
  return true;
}
