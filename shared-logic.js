// Gemeinsamer Klassenlink: Namenseingabe ist kein Identitaetsnachweis.
export const normalizeName = raw => {
  const name = String(raw ?? '').trim().replace(/ +/gu, ' ');
  if (name.length < 2 || name.length > 60 || name === '.' || name === '..' || /[\x00-\x1f\x7f/#?\\]/u.test(name)) {
    throw new Error('Bitte einen Namen mit 2 bis 60 Zeichen eingeben (ohne /, #, ? oder Steuerzeichen).');
  }
  return { name, nameKey: name.toLowerCase() };
};
export const GROUPS = Object.freeze([
  Object.freeze({id: 'gruppe-1', label: 'Gruppe 1'}),
  Object.freeze({id: 'gruppe-2', label: 'Gruppe 2'})
]);
// Die Zahl der Gruppen ist fuer diese Anwendung unveraenderlich.
export function verifyGroups(groups) {
  if (!Array.isArray(groups) || groups.length !== 2 ||
      groups.some((g, i) => !g || g.id !== GROUPS[i].id || g.label !== GROUPS[i].label)) {
    throw new Error('Diese Anwendung verwendet ausschliesslich Gruppe 1 und Gruppe 2.');
  }
  return groups;
}
