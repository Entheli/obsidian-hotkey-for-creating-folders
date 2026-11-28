export function folderPathParts(value) {
  return value
    .replace(/\\/g, '/')
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function matchingFolderPaths(folderPaths, input) {
  const inputParts = input.replace(/\\/g, '/').split('/');
  const fragment = (inputParts.pop() ?? '').trim().toLowerCase();
  const parentParts = inputParts.map((part) => part.trim()).filter(Boolean);
  const parentPath = parentParts.join('/').toLowerCase();
  const matches = new Set();

  for (const folderPath of folderPaths) {
    const candidateParts = folderPathParts(folderPath);
    if (candidateParts.length !== parentParts.length + 1) continue;
    const candidateParent = candidateParts.slice(0, -1).join('/').toLowerCase();
    const candidateName = candidateParts[candidateParts.length - 1].toLowerCase();
    if (candidateParent === parentPath && candidateName.startsWith(fragment)) matches.add(folderPath);
  }

  return [...matches];
}
