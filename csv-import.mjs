export function parseCsv(input) {
  const text = String(input).replace(/^\uFEFF/, '');
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"' && !field) quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); if (row.some(Boolean)) rows.push(row);
      row = []; field = '';
    } else field += c;
  }
  if (quoted) throw new Error('Незакрытая кавычка в CSV');
  row.push(field); if (row.some(Boolean)) rows.push(row);
  if (!rows.length) return [];
  const headers = rows.shift().map(x => x.trim());
  if (!headers.includes('post_text') || !headers.includes('post_code')) {
    throw new Error('В CSV нужны столбцы post_text и post_code');
  }
  return rows.map(values => Object.fromEntries(headers.map((h, i) => [h, values[i] || ''])));
}

export function csvPosts(input) {
  const unique = new Map();
  for (const row of parseCsv(input)) {
    const code = row.post_code.trim(), text = row.post_text.trim();
    if (!/^[A-Za-z0-9_-]+$/.test(code) || !text || unique.has(code)) continue;
    unique.set(code, { id: 'csv-' + code, text, username: '', permalink: 'https://www.threads.com/t/' + code });
  }
  return [...unique.values()];
}
